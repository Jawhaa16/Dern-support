# Dern-Support V1 Implementation Checklist

## Phase 1 - Project Inspection
- [x] Existing React and Vite structure inspected
- [x] Existing nine frontend routes identified
- [x] Existing Express server inspected
- [x] Existing SQLite schema inspected
- [x] Node and npm versions checked
- [ ] Implementation gaps documented

## Phase 2 - Dependencies and Configuration
- [ ] Install better-sqlite3 and backend security dependencies
- [ ] Install Axios in the React client
- [ ] Configure environment variables
- [ ] Configure database connection
- [ ] Configure Express middleware

## Phase 3 - SQLite Database
- [ ] Create the 16 required tables
- [ ] Add constraints, indexes and foreign keys
- [ ] Create persistent `database/dern_support.db`
- [ ] Create safe seed script
- [ ] Create ERD and data dictionary

## Phase 4 - Authentication
- [ ] Add user/customer registration
- [ ] Add login, logout and current-user endpoints
- [ ] Add password hashing and JWT cookies
- [ ] Add profile and password updates
- [ ] Add role and resource authorisation

## Phase 5 - Requests and Scheduling
- [ ] Implement support requests
- [ ] Implement appointment booking and conflicts
- [ ] Implement technician jobs and assignments
- [ ] Implement request status history

## Phase 6 - Quotations and Inventory
- [ ] Implement quotation versions and calculations
- [ ] Implement quote approval/rejection
- [ ] Implement spare-part CRUD
- [ ] Implement stock movements and reservations

## Phase 7 - Knowledge, Feedback and Reporting
- [ ] Implement knowledge base articles
- [ ] Implement article feedback
- [ ] Implement customer feedback
- [ ] Implement notifications
- [ ] Implement dashboard reports

## Phase 8 - React Integration
- [ ] Add Axios API services
- [ ] Add authentication context and protected routes
- [ ] Connect login and registration
- [ ] Connect customer pages
- [ ] Connect technician and inventory pages
- [ ] Connect manager dashboard
- [ ] Remove remaining permanent mock business data

## Phase 9 - Verification
- [ ] Run build and test commands
- [ ] Verify database persistence
- [ ] Verify role permissions
- [ ] Verify end-to-end repair workflow
- [ ] Capture genuine verification evidence

## Phase 10 - Documentation
- [ ] Create API documentation
- [ ] Create architecture documentation
- [ ] Create screenshot guide
- [ ] Create Postman collection
- [ ] Update README
