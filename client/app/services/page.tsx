import React from 'react';
import ServicesContent from '@/component/ServicesContent';
import Footer from '@/component/Footer';

export default function ServicesPage() {
    return (
        <div className="min-h-screen flex flex-col bg-[#F6F9FE]">
            <ServicesContent />
            <Footer />
        </div>
    );
}