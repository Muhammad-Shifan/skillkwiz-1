import React from 'react';
import ServicesContent from '@/component/ServicesContent';
import Footer from '@/component/Footer';

export default function ServicesPage() {
    return (
        <div className="min-h-screen flex flex-col bg-[#050f2c]">
            <ServicesContent />
            <Footer />
        </div>
    );
}