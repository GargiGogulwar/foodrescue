# Ansible — Future EC2 Configuration & Deployment

This directory is reserved for Ansible playbooks that configure the EC2 instance(s)
provisioned by Terraform and deploy FoodRescue onto them.

## Planned structure

```
ansible/
  inventory.ini          # EC2 host(s), populated from Terraform output
  playbook.yml            # main playbook: install Docker, clone repo, run compose
  roles/
    docker/                # installs Docker Engine + Docker Compose plugin
    app/                    # clones/pulls the repo, writes .env, runs docker compose up -d
```

## Planned workflow

```bash
cd ansible
ansible-playbook -i inventory.ini playbook.yml --private-key ~/.ssh/your-key.pem
```

## Planned playbook responsibilities

1. Update apt packages and install Docker Engine + the Docker Compose plugin.
2. Create a deploy user and add it to the `docker` group.
3. Clone (or pull the latest) FoodRescue repository onto the instance.
4. Write a production `.env` file from Ansible vault-encrypted secrets (JWT_SECRET, etc.).
5. Run `docker compose up -d --build` to start MongoDB, backend, and frontend.
6. Optionally configure an Nginx reverse proxy + Let's Encrypt TLS certificate in front
   of the frontend/backend containers.
