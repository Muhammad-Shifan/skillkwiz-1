import React from 'react';
import Link from 'next/link';

export default function Footer() {
    return (
        <footer className="bg-gradient-to-r from-[#061B44] via-[#0B3B8C] to-[#08255A] text-white print:hidden">
            <div className="max-w-7xl mx-auto px-6 py-12">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <div>
                        <h3 className="text-lg font-semibold mb-4 text-white">About Us</h3>
                        <p className="text-sm text-blue-100/90 mb-4 leading-relaxed">
                            SkillKwiz is at the forefront of transforming recruitment with
                            innovative assessment solutions and best-in-class support.
                        </p>
                    </div>

                    <div>
                        <h3 className="text-lg font-semibold mb-4 text-white">Quick Links</h3>
                        <ul className="space-y-2 text-sm text-blue-100/90">
                            <li>
                                <Link href="/" className="hover:text-white hover:underline transition-colors">
                                    Home
                                </Link>
                            </li>
                            <li>
                                <Link href="/about" className="hover:text-white hover:underline transition-colors">
                                    About Us
                                </Link>
                            </li>
                            <li>
                                <Link href="/services" className="hover:text-white hover:underline transition-colors">
                                    Services
                                </Link>
                            </li>
                            <li>
                                <Link href="/blog" className="hover:text-white hover:underline transition-colors">
                                    Blog
                                </Link>
                            </li>
                        </ul>
                    </div>

                    <div>
                        <h3 className="text-lg font-semibold mb-4 text-white">Contact Info</h3>
                        <div className="space-y-2 text-sm text-blue-100/90">
                            <p>
                                <span className="block">Address: 5th Block,</span>
                                <span className="block">Jayanagar, Bangalore 560041</span>
                            </p>
                            <p>
                                Email:{" "}
                                <a href="mailto:info@skillkwiz.com" className="hover:text-white hover:underline transition-colors">
                                    info@skillkwiz.com
                                </a>
                            </p>
                            <p>
                                Phone:{" "}
                                <a href="tel:+919740377330" className="hover:text-white hover:underline transition-colors">
                                    +91-9740377330
                                </a>
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="border-t border-white/15">
                <div className="max-w-7xl mx-auto px-6 py-4 text-sm text-blue-100/80 text-center">
                    © 2026 SkillKwiz. All rights reserved.
                </div>
            </div>
        </footer>
    );
}
