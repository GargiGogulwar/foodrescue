# Terraform — Future AWS Deployment

This directory is reserved for Terraform configuration that will provision the AWS
infrastructure needed to run FoodRescue in production:

- A VPC with public/private subnets
- An EC2 instance (or Auto Scaling Group) to host the Dockerized application
- A security group opening ports 22 (SSH), 80/443 (HTTP/HTTPS), and internal access to 3000/8000/27017
- An Elastic IP or Application Load Balancer in front of the frontend/backend
- Optionally, a managed MongoDB Atlas cluster or a dedicated EC2 instance / EBS volume for MongoDB data

## Planned structure

```
terraform/
  main.tf          # provider + root module wiring
  vpc.tf           # VPC, subnets, routing
  ec2.tf           # EC2 instance(s), security groups, key pair
  variables.tf     # input variables (instance type, region, etc.)
  outputs.tf       # public IP / DNS of the deployed app
```

## Planned workflow

```bash
cd terraform
terraform init
terraform plan -var="key_name=your-key"
terraform apply
```

The EC2 instance provisioned here is expected to be configured by the accompanying
Ansible playbooks in `../ansible`, which install Docker and Docker Compose, pull this
repository, and run `docker compose up -d`.
