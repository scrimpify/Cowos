variable "container_services" {
  description = "Containers on the app server, one ECR repository each."
  type        = list(string)
  default     = ["api", "worker", "renderer"]
}

variable "app_instance_type" {
  description = "App server size, with room for Seq (D17). Production size is chosen against the design load (NFR-PERF-11)."
  type        = string
  default     = "t4g.medium"
}

variable "db_instance_class" {
  description = "Staging runs single-AZ on a small class; production is Multi-AZ db.t4g.medium (08 §14)."
  type        = string
  default     = "db.t4g.micro"
}
