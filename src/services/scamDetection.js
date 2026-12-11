// Built-in demo samples. Clearly labeled as simulated demonstrations.
// These are shown on the home page and can be sent through the real API.

export const DEMO_SAMPLES = [
  {
    id: 'sbi-kyc',
    labelKey: 'sbiKyc',
    type: 'message',
    content:
      'URGENT: Your SBI KYC has expired. Your account will be BLOCKED within 24 hours. ' +
      'Verify now at http://sbi-secure-verify.xyz/kyc or share your OTP to avoid suspension. ' +
      'Customer care: 1800-XXX-XXXX. Act immediately!',
  },
  {
    id: 'upi-refund',
    labelKey: 'upiRefund',
    type: 'message',
    content:
      'Dear customer, a refund of Rs. 4,850 has been credited to your UPI. ' +
      'To receive the amount, pay a small processing fee of Rs. 199 via UPI PIN verification. ' +
      'This offer expires today!',
  },
  {
    id: 'job-offer',
    labelKey: 'jobOffer',
    type: 'message',
    content:
      'Congratulations! You have been selected for a Work From Home job with salary Rs. 45,000/week. ' +
      'Pay Rs. 499 registration fee to activate your account. WhatsApp us at +91-XXXXXXXXXX immediately.',
  },
  {
    id: 'lottery',
    labelKey: 'lottery',
    type: 'message',
    content:
      'You have WON Rs. 25,00,000 in the Lucky Draw Lucky Number lottery! ' +
      'Claim your prize now by paying Rs. 5,000 tax processing fee. ' +
      'Contact lottery.claim-prize@random-mail.xyz. Limited time offer!',
  },
  {
    id: 'bank-block',
    labelKey: 'bankBlock',
    type: 'message',
    content:
      'ALERT: Your bank account has been suspended due to suspicious activity. ' +
      'Confirm your identity within 2 hours by sharing OTP and UPI PIN with our support team ' +
      'on this number. Failure will lead to permanent closure.',
  },
  {
    id: 'legit-delivery',
    labelKey: 'legitDelivery',
    type: 'message',
    content:
      'Your package has been shipped and is out for delivery. Track your order at the official courier website. ' +
      'Estimated delivery: tomorrow between 10 AM and 6 PM. No action is needed from you.',
  },
]
