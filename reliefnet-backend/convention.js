// ⚙️ COMMON API CONVENTIONS
// Pagination
// ?page=1&limit=20

// Response:

// {
//   "data": [],
//   "page": 1,
//   "limit": 20,
//   "total": 240
// }
// Standard Response Format
// Success
// {
//   "success": true,
//   "data": {}
// }
// Error
// {
//   "success": false,
//   "error": "Message here"
// }
// Filtering Pattern
// GET /campaigns?status=ACTIVE&ngo_id=2&sort=created_at:desc