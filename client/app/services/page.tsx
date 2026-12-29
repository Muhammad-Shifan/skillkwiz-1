import React from 'react';
import ServicesContent from '@/component/ServicesContent';
import Footer from '@/component/Footer';

export default function ServicesPage() {
    return (
        <div className="min-h-screen flex flex-col bg-gradient-to-b from-[#F8FAFC] to-[#EBF5FF]">
            <ServicesContent />
            <Footer />
        </div>
    );
}