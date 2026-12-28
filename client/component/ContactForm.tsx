'use client';

import React, { useState } from 'react';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ContactForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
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
          className="px-4 py-3 rounded-md bg-red-500/20 border border-red-400/60 text-xs sm:text-sm text-[#ffb4b4]"
        >
          {error}
        </div>
      )}

      {submitted && (
        <div
          role="status"
          aria-live="polite"
          className="px-4 py-3 rounded-md bg-[#166534]/40 border border-[#4ade80]/50 text-xs sm:text-sm text-[#bbf7d0]"
        >
          Thank you for reaching out! Our team will get back to you shortly.
        </div>
      )}

      <div>
        <label htmlFor="contact-name" className="block text-xs sm:text-sm font-semibold text-white mb-1.5">
          Full Name <span className="text-red-400">*</span>
        </label>
        <input
          id="contact-name"
          type="text"
          placeholder="Enter your full name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full px-4 py-3 rounded-md bg-[#353535] border border-white/10 text-white placeholder-gray-400 text-xs sm:text-sm outline-none focus:ring-2 focus:ring-[#50e3c2]"
        />
      </div>

      <div>
        <label htmlFor="contact-email" className="block text-xs sm:text-sm font-semibold text-white mb-1.5">
          Email <span className="text-red-400">*</span>
        </label>
        <input
          id="contact-email"
          type="email"
          placeholder="Enter your email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full px-4 py-3 rounded-md bg-[#353535] border border-white/10 text-white placeholder-gray-400 text-xs sm:text-sm outline-none focus:ring-2 focus:ring-[#50e3c2]"
        />
      </div>

      <div>
        <label htmlFor="contact-message" className="block text-xs sm:text-sm font-semibold text-white mb-1.5">
          Message <span className="text-red-400">*</span>
        </label>
        <textarea
          id="contact-message"
          rows={4}
          placeholder="How can we help you?"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="w-full px-4 py-3 rounded-md bg-[#353535] border border-white/10 text-white placeholder-gray-400 text-xs sm:text-sm outline-none focus:ring-2 focus:ring-[#50e3c2] resize-y"
        />
      </div>

      <button
        type="submit"
        className="w-full py-3 rounded-md bg-gradient-to-r from-[#50e3c2] to-[#2c8a7e] hover:opacity-95 text-white font-semibold text-sm transition-opacity cursor-pointer shadow"
      >
        Send Message
      </button>
    </form>
  );
}
