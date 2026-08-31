terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
  }

  required_version = ">= 1.5.0"
}

provider "aws" {
  region = "ap-south-1"
}

# Get the default VPC
data "aws_vpc" "default" {
  default = true
}

# Get a default subnet
data "aws_subnets" "default" {
  filter {
    name   = "vpc-id"
    values = [data.aws_vpc.default.id]
  }
}

# Security group for FoodRescue
resource "aws_security_group" "foodrescue" {
  name        = "foodrescue-sg"
  description = "Security group for FoodRescue application"
  vpc_id      = data.aws_vpc.default.id

  # SSH
  ingress {
    description = "SSH"
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  # HTTP
  ingress {
    description = "HTTP"
    from_port   = 80
    to_port     = 80
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  # Frontend
  ingress {
    description = "FoodRescue Frontend"
    from_port   = 3000
    to_port     = 3000
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  # Backend API
  ingress {
    description = "FoodRescue Backend"
    from_port   = 8000
    to_port     = 8000
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  # Outbound traffic
  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = {
    Name        = "foodrescue-sg"
    Project     = "FoodRescue"
    Environment = "development"
  }
}

# Ubuntu EC2 instance
resource "aws_instance" "foodrescue" {
  ami           = "ami-03f4878755434977f"
  instance_type = "t3.micro"

  subnet_id = data.aws_subnets.default.ids[0]

  key_name = "foodrescue-key"

  vpc_security_group_ids = [
    aws_security_group.foodrescue.id
  ]

  tags = {
    Name        = "foodrescue-server"
    Project     = "FoodRescue"
    Environment = "development"
  }
}