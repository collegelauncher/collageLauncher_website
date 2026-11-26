# Student Profile Management API Documentation

## Overview

This document provides comprehensive API documentation for the Student Profile Management module. All endpoints require JWT Bearer Token authentication.

**Base URL:** `https://api.collegelauncher.com/api/v1/student`

---

## Index

1. [View Profile](#1-view-profile)
2. [Edit Profile](#2-edit-profile)
3. [Academic Details](#3-academic-details)
4. [Preferences](#4-preferences)
5. [Address Management](#5-address-management)
6. [Upload Avatar](#6-upload-avatar)

---

## 1. View Profile

### Endpoint Name & Description
Retrieve complete student profile data including personal information, academic details, preferences, and addresses.

### HTTP Method
`GET`

### URL Path
`/api/v1/student/profile`

### Authentication Requirement
Bearer Token (JWT)

### Request Headers
```
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

### Request Payload/Body
None

### Success Response
**HTTP 200 OK**
```json
{
  "success": true,
  "data": {
    "profile": {
      "id": 12345,
      "studentId": "STU2024001234",
      "firstName": "John",
      "lastName": "Doe",
      "email": "john.doe@example.com",
      "phoneNumber": "+1-555-123-4567",
      "dateOfBirth": "2002-05-15",
      "gender": "male",
      "avatarUrl": "https://cdn.collegelauncher.com/avatars/john_doe_12345.jpg",
      "bio": "Computer Science student passionate about AI and Machine Learning",
      "createdAt": "2024-01-15T10:30:00Z",
      "updatedAt": "2024-05-20T14:45:00Z"
    },
    "academic": {
      "program": "Bachelor of Computer Science",
      "major": "Artificial Intelligence",
      "minor": "Mathematics",
      "year": 3,
      "semester": 6,
      "gpa": 3.75,
      "expectedGraduation": "2025-05-15",
      "enrollmentStatus": "active",
      "advisor": "Dr. Sarah Johnson"
    },
    "preferences": {
      "notifications": {
        "email": true,
        "sms": false,
        "push": true
      },
      "theme": "dark",
      "language": "en-US",
      "interests": ["AI", "Data Science", "Robotics"],
      "communicationPreference": "email"
    },
    "addresses": {
      "permanent": {
        "street": "123 Main Street",
        "city": "New York",
        "state": "NY",
        "zipCode": "10001",
        "country": "USA"
      },
      "shipping": {
        "street": "456 College Ave, Dorm 12B",
        "city": "Boston",
        "state": "MA",
        "zipCode": "02115",
        "country": "USA"
      }
    }
  }
}
```

### Error Responses

**HTTP 401 Unauthorized**
```json
{
  "success": false,
  "error": {
    "code": "AUTH_FAILED",
    "message": "Invalid or expired token"
  }
}
```

**HTTP 500 Internal Server Error**
```json
{
  "success": false,
  "error": {
    "code": "INTERNAL_ERROR",
    "message": "Failed to retrieve profile data"
  }
}
```

---

## 2. Edit Profile

### Endpoint Name & Description
Update basic student profile information such as name, contact details, and bio.

### HTTP Method
`PUT`

### URL Path
`/api/v1/student/profile`

### Authentication Requirement
Bearer Token (JWT)

### Request Headers
```
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

### Request Payload/Body
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "phoneNumber": "+1-555-123-4567",
  "dateOfBirth": "2002-05-15",
  "gender": "male",
  "bio": "Computer Science student passionate about AI and Machine Learning"
}
```

**Field Specifications:**
| Field | Type | Required | Validation |
|-------|------|----------|------------|
| firstName | string | Yes | 1-50 characters |
| lastName | string | Yes | 1-50 characters |
| phoneNumber | string | No | E.164 format |
| dateOfBirth | string | No | ISO 8601 (YYYY-MM-DD) |
| gender | string | No | "male", "female", "other", "prefer_not_to_say" |
| bio | string | No | Max 500 characters |

### Success Response
**HTTP 200 OK**
```json
{
  "success": true,
  "message": "Profile updated successfully",
  "data": {
    "id": 12345,
    "firstName": "John",
    "lastName": "Doe",
    "phoneNumber": "+1-555-123-4567",
    "dateOfBirth": "2002-05-15",
    "gender": "male",
    "bio": "Computer Science student passionate about AI and Machine Learning",
    "updatedAt": "2024-05-22T10:30:00Z"
  }
}
```

### Error Responses

**HTTP 400 Bad Request**
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input data",
    "details": [
      {
        "field": "phoneNumber",
        "message": "Invalid phone number format"
      }
    ]
  }
}
```

**HTTP 401 Unauthorized**
```json
{
  "success": false,
  "error": {
    "code": "AUTH_FAILED",
    "message": "Invalid or expired token"
  }
}
```

**HTTP 500 Internal Server Error**
```json
{
  "success": false,
  "error": {
    "code": "UPDATE_FAILED",
    "message": "Failed to update profile"
  }
}
```

---

## 3. Academic Details

### Endpoint Name & Description
Update student academic information including program, major, minor, and enrollment status.

### HTTP Method
`PUT`

### URL Path
`/api/v1/student/profile/academic`

### Authentication Requirement
Bearer Token (JWT)

### Request Headers
```
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

### Request Payload/Body
```json
{
  "program": "Bachelor of Computer Science",
  "major": "Artificial Intelligence",
  "minor": "Mathematics",
  "year": 3,
  "semester": 6,
  "gpa": 3.75,
  "expectedGraduation": "2025-05-15",
  "advisor": "Dr. Sarah Johnson"
}
```

**Field Specifications:**
| Field | Type | Required | Validation |
|-------|------|----------|------------|
| program | string | Yes | 2-100 characters |
| major | string | Yes | 2-100 characters |
| minor | string | No | 2-100 characters |
| year | integer | Yes | 1-8 |
| semester | integer | Yes | 1-2 |
| gpa | number | No | 0.0 - 4.0 |
| expectedGraduation | string | No | ISO 8601 (YYYY-MM-DD) |
| advisor | string | No | Max 100 characters |

### Success Response
**HTTP 200 OK**
```json
{
  "success": true,
  "message": "Academic details updated successfully",
  "data": {
    "program": "Bachelor of Computer Science",
    "major": "Artificial Intelligence",
    "minor": "Mathematics",
    "year": 3,
    "semester": 6,
    "gpa": 3.75,
    "expectedGraduation": "2025-05-15",
    "advisor": "Dr. Sarah Johnson",
    "updatedAt": "2024-05-22T10:30:00Z"
  }
}
```

### Error Responses

**HTTP 400 Bad Request**
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid academic year value",
    "details": [
      {
        "field": "year",
        "message": "Year must be between 1 and 8"
      }
    ]
  }
}
```

**HTTP 401 Unauthorized**
```json
{
  "success": false,
  "error": {
    "code": "AUTH_FAILED",
    "message": "Invalid or expired token"
  }
}
```

**HTTP 500 Internal Server Error**
```json
{
  "success": false,
  "error": {
    "code": "UPDATE_FAILED",
    "message": "Failed to update academic details"
  }
}
```

---

## 4. Preferences

### Endpoint Name & Description
Update user preferences including notification settings, theme, language, and interests.

### HTTP Method
`PUT`

### URL Path
`/api/v1/student/profile/preferences`

### Authentication Requirement
Bearer Token (JWT)

### Request Headers
```
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

### Request Payload/Body
```json
{
  "notifications": {
    "email": true,
    "sms": false,
    "push": true
  },
  "theme": "dark",
  "language": "en-US",
  "interests": ["AI", "Data Science", "Robotics"],
  "communicationPreference": "email"
}
```

**Field Specifications:**
| Field | Type | Required | Validation |
|-------|------|----------|------------|
| notifications.email | boolean | No | - |
| notifications.sms | boolean | No | - |
| notifications.push | boolean | No | - |
| theme | string | Yes | "light", "dark", "system" |
| language | string | Yes | ISO 639-1 format |
| interests | array | No | Array of strings, max 10 |
| communicationPreference | string | Yes | "email", "sms", "push" |

### Success Response
**HTTP 200 OK**
```json
{
  "success": true,
  "message": "Preferences updated successfully",
  "data": {
    "notifications": {
      "email": true,
      "sms": false,
      "push": true
    },
    "theme": "dark",
    "language": "en-US",
    "interests": ["AI", "Data Science", "Robotics"],
    "communicationPreference": "email",
    "updatedAt": "2024-05-22T10:30:00Z"
  }
}
```

### Error Responses

**HTTP 400 Bad Request**
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid notification preference",
    "details": [
      {
        "field": "communicationPreference",
        "message": "Must be one of: email, sms, push"
      }
    ]
  }
}
```

**HTTP 401 Unauthorized**
```json
{
  "success": false,
  "error": {
    "code": "AUTH_FAILED",
    "message": "Invalid or expired token"
  }
}
```

**HTTP 500 Internal Server Error**
```json
{
  "success": false,
  "error": {
    "code": "UPDATE_FAILED",
    "message": "Failed to update preferences"
  }
}
```

---

## 5. Address Management

### Endpoint Name & Description
Manage permanent and shipping addresses for the student profile.

### HTTP Method
`PUT`

### URL Path
`/api/v1/student/profile/addresses`

### Authentication Requirement
Bearer Token (JWT)

### Request Headers
```
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

### Request Payload/Body
```json
{
  "permanent": {
    "street": "123 Main Street",
    "city": "New York",
    "state": "NY",
    "zipCode": "10001",
    "country": "USA"
  },
  "shipping": {
    "street": "456 College Ave, Dorm 12B",
    "city": "Boston",
    "state": "MA",
    "zipCode": "02115",
    "country": "USA"
  }
}
```

**Field Specifications (per address):**
| Field | Type | Required | Validation |
|-------|------|----------|------------|
| street | string | Yes | 5-200 characters |
| city | string | Yes | 2-100 characters |
| state | string | Yes | 2-50 characters |
| zipCode | string | Yes | 3-20 characters |
| country | string | Yes | 2-50 characters |

### Success Response
**HTTP 200 OK**
```json
{
  "success": true,
  "message": "Addresses updated successfully",
  "data": {
    "permanent": {
      "street": "123 Main Street",
      "city": "New York",
      "state": "NY",
      "zipCode": "10001",
      "country": "USA"
    },
    "shipping": {
      "street": "456 College Ave, Dorm 12B",
      "city": "Boston",
      "state": "MA",
      "zipCode": "02115",
      "country": "USA"
    },
    "updatedAt": "2024-05-22T10:30:00Z"
  }
}
```

### Error Responses

**HTTP 400 Bad Request**
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid address data",
    "details": [
      {
        "field": "zipCode",
        "message": "Invalid zip code format"
      }
    ]
  }
}
```

**HTTP 401 Unauthorized**
```json
{
  "success": false,
  "error": {
    "code": "AUTH_FAILED",
    "message": "Invalid or expired token"
  }
}
```

**HTTP 500 Internal Server Error**
```json
{
  "success": false,
  "error": {
    "code": "UPDATE_FAILED",
    "message": "Failed to update addresses"
  }
}
```

---

## 6. Upload Avatar

### Endpoint Name & Description
Upload and update the student's profile picture/avatar.

### HTTP Method
`POST`

### URL Path
`/api/v1/student/profile/avatar`

### Authentication Requirement
Bearer Token (JWT)

### Request Headers
```
Authorization: Bearer <jwt_token>
Content-Type: multipart/form-data
```

### Multipart/Form-Data Specification

| Part Name | Type | Required | Specifications |
|-----------|------|----------|----------------|
| avatar | file | Yes | JPEG/PNG/GIF, max 5MB, min 100x100px, max 2000x2000px |

**cURL Example:**
```bash
curl -X POST \
  'https://api.collegelauncher.com/api/v1/student/profile/avatar' \
  -H 'Authorization: Bearer <jwt_token>' \
  -F 'avatar=@/path/to/profile_picture.jpg'
```

### Request Payload/Body
Multipart form data containing the avatar file.

**File Requirements:**
- **Supported formats:** JPEG, PNG, GIF
- **Maximum size:** 5 MB
- **Dimensions:** Minimum 100x100px, Maximum 2000x2000px

### Success Response
**HTTP 200 OK**
```json
{
  "success": true,
  "message": "Avatar uploaded successfully",
  "data": {
    "avatarUrl": "https://cdn.collegelauncher.com/avatars/john_doe_12345_20240522.jpg",
    "avatarKey": "john_doe_12345_20240522",
    "uploadedAt": "2024-05-22T10:30:00Z"
  }
}
```

### Error Responses

**HTTP 400 Bad Request**
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid file format or size exceeded",
    "details": [
      {
        "field": "avatar",
        "message": "File must be JPEG, PNG, or GIF format"
      }
    ]
  }
}
```

**HTTP 401 Unauthorized**
```json
{
  "success": false,
  "error": {
    "code": "AUTH_FAILED",
    "message": "Invalid or expired token"
  }
}
```

**HTTP 404 Not Found**
```json
{
  "success": false,
  "error": {
    "code": "NOT_FOUND",
    "message": "Student profile not found"
  }
}
```

**HTTP 500 Internal Server Error**
```json
{
  "success": false,
  "error": {
    "code": "UPLOAD_FAILED",
    "message": "Failed to upload avatar"
  }
}
```

---

## Common Error Response Structure

All error responses follow this consistent structure:

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable error message",
    "details": [
      {
        "field": "field_name",
        "message": "Specific field error"
      }
    ]
  }
}
```

## HTTP Status Codes

| Code | Description |
|------|-------------|
| 200 | OK - Successful operation |
| 201 | Created - Resource created successfully |
| 400 | Bad Request - Invalid input data |
| 401 | Unauthorized - Authentication failed |
| 404 | Not Found - Resource not found |
| 500 | Internal Server Error - Server-side error |