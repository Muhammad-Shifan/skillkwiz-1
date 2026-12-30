'use client';

import React, { useState } from 'react';
import { sendContactMail } from '@/lib/mailApi';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ContactForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setError('');
    setSubmitted(false);

    if (!name.trim() || !email.trim() || !message.trim()) {
      setError('Please fill in your name, email, and message.');
      return;
    }
    if (!EMAIL_REGEX.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    setIsSubmitting(true);
    const result = await sendContactMail({
      name: name.trim(),
      email: email.trim(),
      message: message.trim(),
    });
    setIsSubmitting(false);

    if (!result.success) {
      setError(result.message || 'Failed to send your message. Please try again.');
      return;
    }

    setSubmitted(true);
    setName('');
    setEmail('');
    setMessage('');
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {error && (
        <div
          role="alert"
          aria-live="polite"
          className="px-4 py-3 rounded-md bg-red-50 border border-red-200 text-xs sm:text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {submitted && (
        <div
          role="status"
          aria-live="polite"
          className="px-4 py-3 rounded-md bg-[#EDF3FC] border border-[#C8DAF5] text-xs sm:text-sm text-[#0B3B8C] font-medium"
        >
          Thank you for reaching out! Our team will get back to you shortly.
        </div>
      )}

      <div>
        <label htmlFor="contact-name" className="block text-xs sm:text-sm font-medium text-black mb-1.5">
          Full Name <span className="text-[#F73C5C]">*</span>
        </label>
        <input
          id="contact-name"
          type="text"
          placeholder="Enter your full name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full px-4 py-3 rounded-md bg-[#F6F9FE] border border-[#CBD5E1] text-[#1E293B] placeholder-[#475569] text-xs sm:text-sm outline-none focus:border-[#0B3B8C] focus:ring-2 focus:ring-[#0B3B8C]/20"
        />
      </div>

      <div>
        <label htmlFor="contact-email" className="block text-xs sm:text-sm font-medium text-black mb-1.5">
          Email <span className="text-[#F73C5C]">*</span>
        </label>
        <input
          id="contact-email"
          type="email"
          placeholder="Enter your email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full px-4 py-3 rounded-md bg-[#F6F9FE] border border-[#CBD5E1] text-[#1E293B] placeholder-[#475569] text-xs sm:text-sm outline-none focus:border-[#0B3B8C] focus:ring-2 focus:ring-[#0B3B8C]/20"
        />
      </div>

      <div>
        <label htmlFor="contact-message" className="block text-xs sm:text-sm font-medium text-black mb-1.5">
          Message <span className="text-[#F73C5C]">*</span>
        </label>
        <textarea
          id="contact-message"
          rows={4}
          placeholder="How can we help you?"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="w-full px-4 py-3 rounded-md bg-[#F6F9FE] border border-[#CBD5E1] text-[#1E293B] placeholder-[#475569] text-xs sm:text-sm outline-none focus:border-[#0B3B8C] focus:ring-2 focus:ring-[#0B3B8C]/20 resize-y"
        />
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full py-3 rounded-md bg-[#F73C5C] disabled:opacity-60 text-white font-semibold text-sm transition-transform duration-200 ease-out hover:scale-[1.03] cursor-pointer disabled:cursor-not-allowed shadow-md"
      >
        {isSubmitting ? 'Sending...' : 'Send Message'}
      </button>
    </form>
  );
}
