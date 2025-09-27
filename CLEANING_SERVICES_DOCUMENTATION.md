# 🧽 WEZON Cleaning Services Feature Documentation

## 📋 Overview

The WEZON Cleaning Services feature provides an automatic, professional cleaning service system that is **mandatory for hosts operating in big cities**. This feature ensures high-quality standards for accommodations in major urban areas while providing a seamless experience for guests, hosts, and cleaning professionals.

## 🏙️ Big City Policy

### Automatic Cleaning Requirement
- **Mandatory**: All bookings in big cities automatically trigger professional cleaning services
- **Guest Payment**: Cleaning costs are automatically charged to guests
- **Host Benefit**: Hosts receive guaranteed professional cleaning without upfront costs

### Supported Big Cities
The system automatically detects and applies mandatory cleaning for properties in:

**North America:**
- New York, Los Angeles, Chicago, Houston, Phoenix, Philadelphia
- San Francisco, Seattle, Denver, Washington D.C., Boston
- Toronto, Vancouver

**Europe:**
- London, Paris, Berlin, Madrid, Rome, Amsterdam
- Barcelona, Vienna, Prague, Zurich, Munich
- Stockholm, Copenhagen

**Asia-Pacific:**
- Tokyo, Singapore, Hong Kong, Sydney

**Middle East & Africa:**
- Dubai, Lagos, Cairo, Nairobi, Casablanca
- Lomé, Cotonou, Abidjan, Dakar

## 🔄 System Workflow

### 1. Booking Completion
```
Guest checks out → System detects big city → Automatic cleaning triggered
```

### 2. Payment Processing
- **Automatic Charge**: Guest's stored payment method is charged
- **Fee Calculation**: Based on city multiplier (1.8x for big cities)
- **Transparent Billing**: Guest receives immediate notification

### 3. Cleaner Assignment
- **Professional Network**: Certified cleaning professionals
- **Quality Assurance**: Background-checked and rated cleaners
- **Real-time Matching**: Automatic assignment based on location and availability

### 4. Service Execution
- **Before Photos**: Mandatory documentation before cleaning starts
- **Professional Cleaning**: Comprehensive cleaning service
- **After Photos**: Quality verification with timestamp and GPS
- **Direct Capture**: Photos taken live with device camera (no uploads to prevent fraud)

### 5. Rating & Feedback
- **Multi-party Rating**: Guests rate hosts, hosts rate guests, everyone rates cleaning service
- **Quality Tracking**: Performance metrics for continuous improvement
- **Dispute Resolution**: Photo evidence for any quality issues

## 💻 Technical Implementation

### Core Components

#### 1. CleaningServices.tsx
- **Purpose**: Main cleaning service management interface
- **Features**: 
  - Role-based views (Host, Cleaner, Guest)
  - Automatic big city detection
  - Real-time status tracking
  - Photo capture integration

#### 2. PhotoCapture.tsx
- **Purpose**: Direct camera photo capture for quality assurance
- **Features**:
  - Live camera feed with overlay information
  - Timestamp and GPS metadata
  - Before/after photo comparison
  - No file upload requirement (fraud prevention)

#### 3. RatingSystem.tsx
- **Purpose**: Comprehensive rating system for all services
- **Features**:
  - Multi-service rating (hosts, restaurants, car rentals, cleaning)
  - Badge system (Bronze, Silver, Gold, Platinum)
  - Statistical analysis and trends
  - Review management

#### 4. BookingIntegration.tsx
- **Purpose**: Integration with existing booking system
- **Features**:
  - Automatic cleaning trigger detection
  - Big city identification
  - Payment processing integration
  - Status management

#### 5. CleaningPaymentSystem.tsx
- **Purpose**: Payment processing for cleaning services
- **Features**:
  - Multiple payment methods (Card, Mobile Money, Crypto, Bank Transfer)
  - Automatic payment processing
  - Fee calculation and transparency
  - Payment history and receipts

### Database Schema

```sql
-- Cleaning Requests Table
CREATE TABLE cleaning_requests (
    id UUID PRIMARY KEY,
    booking_id UUID REFERENCES bookings(id),
    host_id UUID REFERENCES users(id),
    guest_id UUID REFERENCES users(id),
    cleaner_id UUID REFERENCES users(id),
    property_address TEXT NOT NULL,
    city TEXT NOT NULL,
    scheduled_date TIMESTAMP NOT NULL,
    status cleaning_status NOT NULL,
    before_photos TEXT[],
    after_photos TEXT[],
    payment_amount DECIMAL(10,2),
    rating INTEGER,
    notes TEXT,
    is_automatic_request BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Payment Records Table
CREATE TABLE cleaning_payments (
    id UUID PRIMARY KEY,
    cleaning_request_id UUID REFERENCES cleaning_requests(id),
    guest_id UUID REFERENCES users(id),
    amount DECIMAL(10,2) NOT NULL,
    fee DECIMAL(10,2) NOT NULL,
    total_amount DECIMAL(10,2) NOT NULL,
    payment_method TEXT NOT NULL,
    status payment_status NOT NULL,
    transaction_id TEXT,
    auto_payment BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Ratings Table
CREATE TABLE service_ratings (
    id UUID PRIMARY KEY,
    service_type service_type_enum NOT NULL,
    service_id UUID NOT NULL,
    user_id UUID REFERENCES users(id),
    booking_id UUID REFERENCES bookings(id),
    rating INTEGER CHECK (rating >= 1 AND rating <= 5),
    review TEXT,
    photos TEXT[],
    verified BOOLEAN DEFAULT false,
    helpful_count INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW()
);
```

## 🚀 Navigation & Routes

### New Pages Added:
1. **`/bookings`** - Booking Dashboard with cleaning integration
2. **`/cleaning-services`** - Dedicated cleaning services management
3. **`/ratings`** - Comprehensive rating and review system

### Integration Points:
- **App.tsx**: Added new routes and navigation
- **Existing booking flow**: Enhanced with automatic cleaning triggers
- **Payment system**: Extended with cleaning service charges

## 📱 User Interfaces

### Host Dashboard
- **Automatic Notifications**: When cleaning is triggered for big city bookings
- **Service Management**: Monitor cleaning progress and quality
- **Performance Analytics**: Track cleaning service ratings and feedback

### Guest Experience
- **Transparent Billing**: Clear notification of cleaning charges
- **Service Tracking**: Real-time updates on cleaning progress
- **Quality Assurance**: Access to before/after photos

### Cleaner Interface
- **Job Management**: Accept and manage cleaning assignments
- **Photo Documentation**: Required before/after photo capture
- **Earnings Tracking**: Payment and performance analytics

## 💰 Pricing & Economics

### Fee Structure
- **Base Cleaning Fee**: $100-150 depending on property size
- **Big City Multiplier**: 1.8x for major urban areas
- **Platform Commission**: 15% (Cleaner receives 85%)
- **Payment Processing**: 1.0% - 2.9% depending on method

### Example Calculation (New York):
```
Base Fee: $120
Big City Multiplier: 1.8x
Total Cleaning Cost: $216
Platform Fee (15%): $32.40
Cleaner Payment: $183.60
```

## 🔒 Security & Quality Assurance

### Photo Verification
- **Live Capture**: Photos must be taken with device camera
- **Metadata Validation**: Timestamp, GPS, and device information
- **Fraud Prevention**: No photo uploads allowed
- **Quality Standards**: Clear documentation requirements

### Payment Security
- **PCI Compliance**: Secure payment processing
- **Automatic Billing**: Stored payment methods for seamless experience
- **Dispute Protection**: Photo evidence for quality issues
- **Refund Policy**: Automated refunds for service failures

### Professional Standards
- **Background Checks**: All cleaning professionals verified
- **Insurance Requirements**: Liability coverage for all cleaners
- **Rating System**: Performance tracking and quality control
- **Training Programs**: Standardized cleaning protocols

## 📊 Analytics & Reporting

### Key Metrics
- **Service Completion Rate**: 98%+ target
- **Average Rating**: 4.8+ stars target
- **Response Time**: <2 hours for service assignment
- **Photo Compliance**: 100% before/after documentation

### Business Intelligence
- **Revenue Tracking**: Cleaning service income by city
- **Quality Metrics**: Rating trends and improvement areas
- **Operational Efficiency**: Cleaner utilization and scheduling
- **Customer Satisfaction**: Guest and host feedback analysis

## 🚀 Future Enhancements

### Planned Features
1. **AI Photo Analysis**: Automatic quality assessment
2. **Smart Scheduling**: Predictive cleaning slot optimization
3. **Eco-Friendly Options**: Green cleaning product choices
4. **Service Customization**: Tailored cleaning packages
5. **Integration APIs**: Third-party cleaning service providers

### Scalability Considerations
- **Multi-language Support**: Localized interfaces for global markets
- **Currency Flexibility**: Local payment methods and currencies
- **Regulatory Compliance**: Local laws and service requirements
- **Performance Optimization**: Caching and real-time updates

---

## 📞 Support & Contact

For technical support or feature requests regarding the cleaning services system:
- **Email**: support@wezon.com
- **Documentation**: [Internal Wiki Link]
- **Development Team**: [Team Contact Information]

---

*This feature represents a significant enhancement to the WEZON platform, ensuring consistent quality standards across all major urban markets while providing seamless automation for hosts and guests.*