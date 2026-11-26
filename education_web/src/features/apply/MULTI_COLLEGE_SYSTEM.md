# Multi-College Application + Checkout System

## Overview

A comprehensive single-application-to-multiple-colleges system built with Next.js, React Context, and Tailwind CSS. Students fill ONE application form and can apply to MULTIPLE colleges, with a single payment for all selected colleges.

## System Architecture

### Core Concept
- **Single Application Form**: Fill once, apply to many colleges
- **Application Cart**: Add multiple colleges using "Apply Now" buttons
- **Single Payment**: Pay once for all selected colleges (₹500 per college + ₹99 service fee)
- **Persistent State**: Form data persists across navigation via React Context + localStorage

## Component Structure

### 1. ApplicationContext (`src/context/ApplicationContext.tsx`)
Global state management for the entire application flow.

**State:**
- `draft.selectedColleges` - Array of selected college IDs
- `draft.userDetails` - Applicant personal information
- `draft.documents` - Uploaded documents
- `step` - Current step in the application flow

**Key Methods:**
- `selectColleges(collegeIds: number[])` - Add/remove colleges from selection
- `updateUserDetails(data)` - Update applicant information
- `submitApplication()` - Submit application and create payment record
- `calculateTotalFee(collegeCount?)` - Calculate total fees

**Fee Constants:**
```typescript
const COLLEGE_FEE = 500;  // Per college
const SERVICE_FEE = 99;   // One-time service fee
```

### 2. ApplyButton Component (`src/features/apply/components/ApplyButton.tsx`)
Reusable button to add colleges to the application cart.

**Props:**
```typescript
interface ApplyButtonProps {
  college: College;          // College object
  size?: "sm" | "md" | "lg";   // Button size
  variant?: "primary" | "outline"; // Button variant
  className?: string;        // Additional CSS classes
}
```

**Features:**
- Toggle between "Apply Now" / "Applied" states
- Updates ApplicationContext selected colleges
- Persists to localStorage for cross-page access
- Shows toast notifications on add/remove
- Displays checkmark when already applied

**Usage:**
```tsx
import { ApplyButton } from "@/features/apply/components/ApplyButton";

<ApplyButton 
  college={college} 
  size="md" 
  variant="primary" 
/>
```

### 3. ApplicationForm Component (`src/features/apply/components/ApplicationForm.tsx`)
Global application form with auto-save functionality.

**Fields:**
- Full Name (required)
- Email (required, email validation)
- Mobile Number (required, 10 digits)
- Qualification (dropdown: 10th, 12th, Diploma, Graduate, etc.)
- Document Upload (drag & drop)

**Features:**
- Auto-save with 500ms debounce (saved indicator)
- Form validation using Zod schema
- Document upload simulation
- Progress indicator (4 steps)
- Selected colleges preview panel
- Fee breakdown calculator
- Redirect to checkout or apply page

**LocalStorage Keys:**
- `application_user_details` - Saved form data
- `college_data` - Selected colleges array

### 4. CollegeCartItem Component (`src/app/application/checkout/page.tsx`)
Internal component for displaying colleges in the checkout page.

**Features:**
- College thumbnail image
- Name, location, type badge
- Toggle selection checkbox
- Remove from cart button
- Fee display (₹500)

### 5. CheckoutPage (`src/app/application/checkout/page.tsx`)
Main checkout interface with cart management.

**Features:**
- Search colleges (name, city, state)
- Add/remove individual colleges
- Select All / Add Filtered / Add All actions
- Real-time fee calculation
- Step-by-step process indicator
- Sticky summary sidebar
- Payment redirection (with validation)

**Validation Before Payment:**
1. At least one college selected
2. User logged in
3. Application form completed (name, email, phone)

**Navigation Flow:**
```
ApplicationForm → CheckoutPage → PaymentPage → SuccessPage
```

## UI Integration

### Updated CollegeCard (`src/components/common/CollegeCard.tsx`)
Added Apply button to existing college cards.

**Changes:**
- Apply button replaces fee-only button
- Toggle state: "Apply" / "Applied"
- Updates ApplicationContext and localStorage
- Shows toast notifications

### Updated CollegeCardExtended (`src/components/shared/CollegeCardExtended.tsx`)
Added Apply button to extended college cards (list/grid views).

**Changes:**
- Primary Apply Now button
- Toggle state with Check icon
- Context-aware (checks if already in selection)
- Persists to localStorage

### Updated ApplyPage (`src/app/apply/page.tsx`)
Modified to use new ApplicationForm.

**Changes:**
- Step "init" shows ApplicationForm
- Redirects to checkout if colleges already selected
- Maintains existing CollegeSelection for legacy flow

## Data Flow

### 1. Adding Colleges
```
CollegeCard ApplyButton → ApplicationContext → localStorage
    ↓
Toast notification
    ↓
UI updates (button state)
```

### 2. Form Submission
```
ApplicationForm → Validation → updateUserDetails → localStorage
    ↓
Redirect to Checkout
    ↓
Select more colleges or proceed to payment
```

### 3. Checkout Process
```
CheckoutPage → Validate selection → Validate user details
    ↓
Redirect to PaymentPage
    ↓
Razorpay payment
    ↓
submitApplication → localStorage
    ↓
Redirect to SuccessPage
```

### 4. Payment Flow
```
PaymentPage → SubmitApplication
    ↓
Creates Application record
    ↓
Stores in localStorage (current_application)
    ↓
Redirect to SuccessPage
```

## Application Flow Steps

### Step 1: Fill Application Form (`/application/form` or `/apply`)
- Fill personal details (auto-saved)
- Upload documents
- System redirects to checkout

### Step 2: Checkout (`/application/checkout`)
- Review selected colleges
- Add/remove colleges
- See real-time fee calculation
- Proceed to payment

### Step 3: Payment (`/application/payment`)
- Razorpay integration
- Secure payment gateway
- Auto-submit on success

### Step 4: Success (`/application/success`)
- Confirmation message
- Application details
- Download receipt option

## LocalStorage Keys

| Key | Purpose | Format |
|-----|---------|--------|
| `application_user_details` | Saved form data | `{name, email, phone, qualification}` |
| `college_data` | Selected colleges | `[{College}, ...]` |
| `application_documents` | Uploaded documents | `[{Document}, ...]` |
| `current_application` | Submitted application | `{Application}` |

## Type Definitions

### ApplicationDraft (`src/types/index.ts`)
```typescript
export interface ApplicationDraft {
  selectedColleges: number[];      // Array of college IDs
  selectedCourse?: string;          // Optional course
  userDetails?: Partial<User>;      // Applicant info
  documents?: Document[];          // Uploaded docs
}
```

### Application (`src/types/index.ts`)
```typescript
export interface Application {
  id: string;                      // APP-{timestamp}
  userId: string;
  colleges: College[];             // Selected colleges
  status: ApplicationStatus;       // draft | pending | submitted | accepted | rejected
  documents: Document[];
  paymentStatus: PaymentStatus;    // pending | paid | failed | refunded
  amount: number;                  // Total amount
  applicationFee: number;          // Colleges × 500
  serviceFee: number;              // 99
  createdAt: string;
  updatedAt: string;
}
```

## Routing

### New Routes
- `/application/form` - Application form (via ApplyPage step="init")
- `/application/checkout` - Checkout page (NEW)

### Existing Routes (Unchanged)
- `/apply` - Landing / Selection page
- `/application/summary` - Summary page
- `/application/documents` - Documents upload
- `/application/payment` - Payment page
- `/application/success` - Success page
- `/application/track` - Track applications

## Key Features

### 1. Persistence
- Form data auto-saves every 500ms
- Survives page refresh
- Cross-page data sharing via Context + localStorage

### 2. Real-time Calculation
- Fee updates as colleges are added/removed
- Shows breakdown: Application Fee + Service Fee
- Updates instantly in all components

### 3. Validation
- Form validation (Zod schema)
- Payment validation (min 1 college, user logged in, form complete)
- Document upload validation

### 4. User Experience
- Toast notifications on all actions
- Auto-save indicator
- Progress tracking
- Responsive design (mobile + desktop)

## Integration Points

### With Existing Codebase
1. **ApplicationContext** - Already exists, extended with `calculateTotalFee`
2. **CollegeCard** - Updated with Apply button
3. **CollegeCardExtended** - Updated with Apply button
4. **ApplyPage** - Modified to use ApplicationForm
5. **ApplyModal** - Unchanged (separate use case)
6. **CollegeSelection** - Unchanged (legacy flow)

### With External Systems
1. **AuthContext** - User authentication check
2. **Razorpay** - Payment gateway (PaymentPage)
3. **localStorage** - Data persistence

## Styling

- Tailwind CSS throughout
- Consistent with existing design system
- Responsive (mobile-first)
- Uses existing UI components:
  - `Button`, `Input`, `Textarea`, `Select`
  - `Card`, `Badge`
  - `Toast` for notifications

## Testing Checklist

- [ ] Apply button adds college to cart
- [ ] Apply button toggles state
- [ ] Form auto-saves on typing
- [ ] Form validation works
- [ ] Document upload works
- [ ] Checkout shows correct fees
- [ ] Search filters colleges
- [ ] Add/remove actions work
- [ ] Select All works
- [ ] Payment validation works
- [ ] Redirect to payment works
- [ ] Cross-page data persistence
- [ ] Page refresh persistence

## Performance

- Context updates are optimized with `useCallback`
- Debounced auto-save (500ms)
- No unnecessary re-renders
- Lazy loading where applicable
- Minimal localStorage writes

## Future Enhancements

1. Bulk remove colleges
2. Save multiple application drafts
3. Compare colleges side-by-side
4. Application progress tracker
5. Email confirmation
6. PDF receipt generation
7. Payment history
8. Application status tracking

## Troubleshooting

### Data Not Persisting
- Check localStorage permissions
- Verify no errors in console
- Clear localStorage: `localStorage.clear()`

### Form Not Auto-saving
- Check network tab for errors
- Verify useEffect dependencies
- Check localStorage quota

### Payment Issues
- Verify Razorpay script loaded
- Check payment gateway status
- Verify user authentication

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## Security

- No sensitive data in localStorage
- Form validation on client side
- Payment via secure gateway (Razorpay)
- XSS protection via React escaping
- CSRF protection via framework

## License

Internal use only - Education Website Project
