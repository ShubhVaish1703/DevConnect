# Backend API Documentation

## Backend URL

```txt
http://localhost:5000
```

---

## Start Backend Server

```bash
npm run dev
```

---

# Auth Routes

## Sign Up

Creates a new user account.

### Route

```http
POST /signup
```

### Body

```json
{
  "firstName": "Shubh",
  "lastName": "Vaish",
  "emailId": "shubh@gmail.com",
  "password": "12345678"
}
```

---

## Login

Logs in existing user.

### Route

```http
POST /login
```

### Body

```json
{
  "emailId": "shubh@gmail.com",
  "password": "shubh@123"
}
```

---

## Logout

Logs out current user.

### Route

```http
POST /logout
```

---

# User Routes

## Get Profile

Returns logged-in user profile.

### Route

```http
GET /profile
```

---

## Edit Profile

Updates logged-in user profile.

### Route

```http
PATCH /profile/edit
```

### Allowed Fields

```js
[
  "firstName",
  "lastName",
  "photoUrl",
  "about",
  "gender",
  "age",
  "skills"
]
```

### Body Example

```json
{
  "firstName": "Shubh",
  "about": "Full Stack Developer",
  "skills": ["React", "Node.js"]
}
```

## Search Users

Search other users by first name or full name. The logged-in user is excluded from the results.

> Authentication required

### Route

```http
GET /user/search
```

### Query Parameters

| Parameter | Type | Required | Description |
|------------|--------|----------|-------------|
| query | string | Yes | Search keyword for `firstName` or `fullName` |
| page | number | No | Page number (default: `1`) |
| limit | number | No | Number of users per page (default: `20`, max: `100`) |

### Example Request

```http
GET /user/search?query=john&page=1&limit=10
```

### Notes

- User must be authenticated.
- Search is case-insensitive.
- Results are sorted alphabetically by `firstName`.
- Logged-in user is excluded from search results.
- Supports pagination using `page` and `limit`.
- Maximum allowed value for `limit` is `100`.

## Get User Profile

Fetch another user's public profile using their slug and determine the connection status between the logged-in user and that user.

> Authentication required

### Route

```http
GET /user/getProfile/:slug
```

### Route Parameters

| Parameter | Type | Required | Description |
|------------|--------|----------|-------------|
| slug | string | Yes | Unique slug of the user profile |

### Example Request

```http
GET /user/getProfile/john-doe
```
### Connection Status Values

| Status | Description |
|----------|-------------|
| `connected` | Both users are already connected |
| `pending_sent` | Logged-in user has sent a connection request |
| `pending_received` | Logged-in user has received a connection request |
| `can_send_request` | No connection exists and a request can be sent |

### Error Response

**Status Code:** `400 Bad Request`

```json
{
  "success": false,
  "message": "User not found!"
}
```

### Notes

- User must be authenticated.
- Profile is fetched using the user's `slug`.
- Returns only public profile information.
- Checks existing connection requests in both directions.
- Useful for displaying profile pages and determining which connection action button should be shown:
  - Connect
  - Request Sent
  - Accept Request
  - Connected

## Get Received Connection Requests

Fetch all pending connection requests received by the logged-in user.

> Authentication required

### Route

```http
GET /user/requests/received
```

### Query Parameters

| Parameter | Type | Required | Description |
|------------|--------|----------|-------------|
| page | number | No | Page number (default: `1`) |
| limit | number | No | Number of requests per page (default: `20`, max: `100`) |

### Example Request

```http
GET /user/requests/received?page=1&limit=10
```

### Notes

- User must be authenticated.
- Only pending requests are returned.
- Requests are sorted by newest first (`createdAt: -1`).
- Sender details are populated in the `fromUserId` field.
- Supports pagination using `page` and `limit`.
- Maximum allowed value for `limit` is `100`.
- Use the returned request `_id` to accept or reject a connection request.

## Get My Connections

Fetch all accepted connections of the logged-in user.

> Authentication required

### Route

```http
GET /user/connections
```

### Query Parameters

| Parameter | Type | Required | Description |
|------------|--------|----------|-------------|
| page | number | No | Page number (default: `1`) |
| limit | number | No | Number of connections per page (default: `20`, max: `100`) |

### Example Request

```http
GET /user/connections?page=1&limit=10
```

### Notes

- User must be authenticated.
- Only accepted connections are returned.
- Results are sorted by newest connection first (`createdAt: -1`).
- Supports pagination using `page` and `limit`.
- Maximum allowed value for `limit` is `100`.
- The logged-in user's profile is not included in the response.
- Each item in the `data` array represents the other connected user.
- User details are returned using `USER_SAFE_DATA`.


# Request Routes

## Send Connection Request

Send a connection request to another user.

> Authentication required

### Route

```http
POST /request/send/:toUserId
```

### Route Parameters

| Parameter | Type | Required | Description |
|------------|--------|----------|-------------|
| toUserId | string | Yes | MongoDB ObjectId of the user receiving the connection request |

### Example Request

```http
POST /request/send/6848c9f1a6c2f7d92e6f1234
```

### Success Response

**Status Code:** `201 Created`

```json
{
  "success": true,
  "message": "Connection Request sent to John!"
}
```

### Error Responses

#### User Not Found

**Status Code:** `400 Bad Request`

```json
{
  "success": false,
  "message": "User not found!"
}
```

#### Sending Request to Yourself

**Status Code:** `400 Bad Request`

```json
{
  "success": false,
  "message": "Cannot send connection request to yourself!"
}
```

#### Request Already Exists

**Status Code:** `400 Bad Request`

```json
{
  "success": false,
  "message": "Connection request already exists (pending)"
}
```

or

```json
{
  "success": false,
  "message": "Connection request already exists (accepted)"
}
```

### Notes

- User must be authenticated.
- A user cannot send a connection request to themselves.
- The recipient user must exist.
- Duplicate connection requests are not allowed.
- Existing requests are checked in both directions:
  - Sender → Receiver
  - Receiver → Sender
- A new connection request is created with status `pending`.
- The endpoint returns `201 Created` when the request is successfully sent.

## Review Connection Request

Accept or reject a pending connection request received by the logged-in user.

> Authentication required

### Route

```http
PATCH /request/review/:status/:requestId
```

### Route Parameters

| Parameter | Type | Required | Description |
|------------|--------|----------|-------------|
| status | string | Yes | Action to perform: `accepted` or `rejected` |
| requestId | string | Yes | MongoDB ObjectId of the connection request |

### Example Requests

#### Accept a Request

```http
PATCH /request/review/accepted/6848cab9a6c2f7d92e6f5678
```

#### Reject a Request

```http
PATCH /request/review/rejected/6848cab9a6c2f7d92e6f5678
```

### Success Response (Accepted)

**Status Code:** `200 OK`

```json
{
  "success": true,
  "message": "Request has been accepted !",
  "data": {
    "_id": "6848cab9a6c2f7d92e6f5678",
    "fromUserId": "6848c9f1a6c2f7d92e6f1234",
    "toUserId": "6848d5c9b1a8e3f92c7a4567",
    "status": "accepted",
    "createdAt": "2025-06-01T10:15:30.000Z",
    "updatedAt": "2025-06-01T10:20:45.000Z"
  }
}
```

### Success Response (Rejected)

**Status Code:** `200 OK`

```json
{
  "success": true,
  "message": "Request has been rejected!"
}
```

### Error Response

#### Request Not Found

**Status Code:** `400 Bad Request`

```json
{
  "success": false,
  "message": "Request not found!"
}
```

#### Invalid Status

**Status Code:** `400 Bad Request`

```json
{
  "success": false,
  "message": "Invalid status type!"
}
```

### Notes

- User must be authenticated.
- Only the recipient (`toUserId`) of the request can review it.
- Only requests with status `pending` can be reviewed.
- Accepted requests are updated to status `accepted`.
- Rejected requests are permanently removed from the database.
- Supported review actions:
  - `accepted`
  - `rejected`
- Once accepted, the users become connected.