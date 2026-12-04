# Plans the whole staging stack as it would be on an empty AWS account, with mocked providers:
# no credentials, nothing created. `terraform validate` does not catch values that are only
# known after apply being used as for_each keys.
#
#   terraform init -backend=false && terraform test

mock_provider "aws" {
  mock_data "aws_availability_zones" {
    defaults = { names = ["ap-south-1a", "ap-south-1b", "ap-south-1c"] }
  }
  mock_data "aws_iam_policy_document" {
    defaults = { json = "{\"Version\":\"2012-10-17\",\"Statement\":[]}" }
  }
}

mock_provider "random" {}

run "plans_from_nothing" {
  command = plan
}
