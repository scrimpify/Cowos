# Read by the deploy workflow (terraform output -json).

output "url" {
  description = "Staging entry point: marketing at /, Tenant Admin at /admin/, booking at /book/, Super Admin at /ops/, API at /api/."
  value       = "https://${module.edge.domain_name}"
}

output "distribution_id" {
  value = module.edge.distribution_id
}

output "apps_bucket" {
  value = module.storage.bucket_ids["apps"]
}

output "ecr_repositories" {
  value = module.ecr.repository_urls
}

output "app_server_instance_id" {
  value = module.app_server.instance_id
}
