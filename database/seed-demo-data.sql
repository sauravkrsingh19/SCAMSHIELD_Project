-- Demo samples seed data. Run AFTER schema.sql.
-- These mirror src/services/scamDetection.js for admin-panel management.

insert into public.demo_samples (label, content, type, enabled, sort_order) values
('Fake SBI KYC message',
 'URGENT: Your SBI KYC has expired. Your account will be BLOCKED within 24 hours. Verify now at http://sbi-secure-verify.xyz/kyc or share your OTP to avoid suspension. Customer care: 1800-XXX-XXXX. Act immediately!',
 'message', true, 1),

('UPI refund scam',
 'Dear customer, a refund of Rs. 4,850 has been credited to your UPI. To receive the amount, pay a small processing fee of Rs. 199 via UPI PIN verification. This offer expires today!',
 'message', true, 2),

('Fake job offer',
 'Congratulations! You have been selected for a Work From Home job with salary Rs. 45,000/week. Pay Rs. 499 registration fee to activate your account. WhatsApp us at +91-XXXXXXXXXX immediately.',
 'message', true, 3),

('Lottery scam',
 'You have WON Rs. 25,00,000 in the Lucky Draw Lucky Number lottery! Claim your prize now by paying Rs. 5,000 tax processing fee. Contact lottery.claim-prize@random-mail.xyz. Limited time offer!',
 'message', true, 4),

('Bank account suspension',
 'ALERT: Your bank account has been suspended due to suspicious activity. Confirm your identity within 2 hours by sharing OTP and UPI PIN with our support team on this number. Failure will lead to permanent closure.',
 'message', true, 5),

('Legitimate delivery notification',
 'Your package has been shipped and is out for delivery. Track your order at the official courier website. Estimated delivery: tomorrow between 10 AM and 6 PM. No action is needed from you.',
 'message', true, 6);

insert into public.application_settings (key, value) values
('site_announcement', ''),
('maintenance_mode', 'false'),
('max_daily_analyses', '500')
on conflict (key) do nothing;
