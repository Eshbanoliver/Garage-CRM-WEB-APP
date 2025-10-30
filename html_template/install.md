Garage Management System - Installation Guide

Requirements

Web server (Apache/Nginx)

PHP 7.4 or higher

MySQL 5.7 or higher

Modern web browser

Installation Steps

1\. Database Setup

Create a MySQL database named garage\_management

Import the database structure:

mysql -u root -p garage\_management < database.sql

Update database credentials in config/database.php if needed

2\. File Setup

Copy all files to your web server directory

Ensure proper permissions for PHP files

Make sure the config, auth, and api directories are accessible

3\. Web Server Configuration

Apache (.htaccess)

Create a .htaccess file in the root directory:



RewriteEngine On

RewriteCond %{REQUEST\_FILENAME} !-f

RewriteCond %{REQUEST\_FILENAME} !-d

RewriteRule ^api/(.\*)$ api/$1.php \[L,QSA]



\# Enable CORS

Header always set Access-Control-Allow-Origin "\*"

Header always set Access-Control-Allow-Methods "GET, POST, PUT, DELETE, OPTIONS"

Header always set Access-Control-Allow-Headers "Content-Type, Authorization"

Nginx

Add to your server block:



location /api/ {

&nbsp;   try\_files $uri $uri.php $uri/ =404;

&nbsp;   

&nbsp;   add\_header Access-Control-Allow-Origin \*;

&nbsp;   add\_header Access-Control-Allow-Methods "GET, POST, PUT, DELETE, OPTIONS";

&nbsp;   add\_header Access-Control-Allow-Headers "Content-Type, Authorization";

}

4\. Default Login Credentials

Admin: username: admin, password: admin123

Staff: username: staff, password: staff123

Features Overview

🔐 Authentication System

Role-based login (Admin/Staff)

Session management

Secure password hashing

👥 Customer Management

Add, edit, delete customers

Search by name or phone

Customer contact information

🚗 Vehicle Management

Vehicle registration and details

Link vehicles to customers

Service history tracking

🔧 Service Management

Create service jobs

Track service status

Add parts and labor costs

Assign mechanics

💰 Billing System

Generate bills from service jobs

Automatic tax calculation

Bill status tracking

Print/PDF functionality (requires additional setup)

📊 Reports \& Analytics

Daily service reports

Monthly revenue reports

Mechanic performance

Service type analysis

File Structure

garage-management/

├── index.html              # Login page

├── dashboard.html          # Main dashboard

├── customers.html          # Customer management

├── vehicles.html           # Vehicle management

├── services.html           # Service management

├── billing.html            # Billing system

├── reports.html            # Reports section

├── style.css               # Main stylesheet

├── script.js               # Frontend JavaScript

├── config/

│   └── database.php        # Database configuration

├── auth/

│   └── login.php           # Authentication handler

├── api/

│   ├── customers.php       # Customer API

│   ├── vehicles.php        # Vehicle API

│   ├── services.php        # Service API

│   └── billing.php         # Billing API

├── database.sql            # Database structure

└── install.md              # This file

Security Considerations

Change default passwords immediately

Use HTTPS in production

Implement proper input validation

Regular database backups

Update PHP and MySQL regularly

Customization

Colors and theme: Edit style.css

Business logic: Modify PHP API files

Database structure: Update database.sql

Frontend behavior: Edit script.js

Troubleshooting

Common Issues

Database connection failed: Check credentials in config/database.php

CORS errors: Ensure proper headers in web server configuration

Login not working: Verify database connection and user table

API endpoints not found: Check web server URL rewriting

Support

For technical support or customization requests, please refer to the documentation or contact your system administrator.



License

This software is provided as-is for educational and commercial use. Please ensure compliance with local regulations regarding data protection and business operations.

