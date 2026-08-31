output "instance_public_ip" {
  description = "Public IP address of the FoodRescue EC2 instance"
  value       = aws_instance.foodrescue.public_ip
}

output "instance_public_dns" {
  description = "Public DNS name of the FoodRescue EC2 instance"
  value       = aws_instance.foodrescue.public_dns
}

output "security_group_id" {
  description = "FoodRescue security group ID"
  value       = aws_security_group.foodrescue.id
}