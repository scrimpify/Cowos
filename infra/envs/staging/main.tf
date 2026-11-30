# Staging in ap-south-1: one app server plus managed PostgreSQL (D2), app bundles on
# S3 + CloudFront. CI applies this on every merge to main (.github/workflows/deploy-staging.yml).

terraform {
  required_version = ">= 1.10"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
    random = {
      source  = "hashicorp/random"
      version = "~> 3.6"
    }
  }
  # Bucket comes from `terraform init -backend-config="bucket=<state bucket from infra/bootstrap>"`.
  backend "s3" {
    key          = "staging/terraform.tfstate"
    region       = "ap-south-1"
    encrypt      = true
    use_lockfile = true
  }
}

provider "aws" {
  region = "ap-south-1"
  default_tags {
    tags = { Project = "cowos", Environment = "staging", ManagedBy = "terraform" }
  }
}

locals {
  name = "cowos-staging"
}

data "aws_caller_identity" "current" {}

# Shared secret CloudFront adds to every /api request; the ALB refuses requests without it (08 §6).
resource "random_password" "origin_secret" {
  length  = 48
  special = false
}

module "network" {
  source = "../../modules/network"
  name   = local.name
  cidr   = "10.20.0.0/16"
}

module "ecr" {
  source       = "../../modules/ecr"
  name         = "cowos"
  repositories = var.container_services
}

module "storage" {
  source = "../../modules/storage"
  name   = "${local.name}-${data.aws_caller_identity.current.account_id}"
}

module "alb" {
  source        = "../../modules/alb"
  name          = local.name
  vpc_id        = module.network.vpc_id
  subnet_ids    = module.network.public_subnet_ids
  origin_secret = random_password.origin_secret.result
}

module "database" {
  source                     = "../../modules/database"
  name                       = local.name
  vpc_id                     = module.network.vpc_id
  subnet_ids                 = module.network.private_subnet_ids
  allowed_security_group_ids = [module.app_server.security_group_id]
  instance_class             = var.db_instance_class
  multi_az                   = false
  allocated_storage_gb       = 20
  backup_retention_days      = 7
  deletion_protection        = false
}

module "app_server" {
  source                = "../../modules/app_server"
  name                  = local.name
  environment           = "staging"
  vpc_id                = module.network.vpc_id
  subnet_id             = module.network.private_subnet_ids[0]
  instance_type         = var.app_instance_type
  alb_security_group_id = module.alb.security_group_id
  api_target_group_arn  = module.alb.api_target_group_arn
  ecr_repository_arns   = module.ecr.repository_arns
  ecr_registry          = "${data.aws_caller_identity.current.account_id}.dkr.ecr.ap-south-1.amazonaws.com"
  db_host               = module.database.endpoint
  db_port               = module.database.port
  db_name               = module.database.database_name
  db_secret_arn         = module.database.master_secret_arn
}

module "edge" {
  source                           = "../../modules/edge"
  name                             = local.name
  apps_bucket_id                   = module.storage.bucket_ids["apps"]
  apps_bucket_arn                  = module.storage.bucket_arns["apps"]
  apps_bucket_regional_domain_name = module.storage.bucket_regional_domain_names["apps"]
  alb_dns_name                     = module.alb.dns_name
  origin_secret                    = random_password.origin_secret.result
}
