'use client';

import { useState } from 'react';

interface FAQItem {
  question: string;
  answer: string;
}

interface FAQProps {
  items: FAQItem[];
  title?: string;
}

export default function FAQ({ items, title }: FAQProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const toggleItem = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section className="bg-white p-8 md:p-12 rounded-2xl shadow-soft border border-gray-200">
      {title && (
        <h2 className="text-3xl md:text-4xl font-bold mb-8 text-text-primary text-center">
          {title}
        </h2>
      )}
      <div className="space-y-4">
        {items.map((item, index) => (
          <div
            key={index}
            className="border border-gray-200 rounded-xl overflow-hidden transition-all duration-300 hover:border-primary-medium hover:shadow-soft"
          >
            <button
              onClick={() => toggleItem(index)}
              className="w-full px-6 py-5 text-right flex items-center justify-between hover:bg-gray-50 transition-colors group"
              aria-expanded={openIndex === index}
            >
              <span className="font-semibold text-text-primary flex-1 group-hover:text-primary-base transition-colors text-lg">
                {item.question}
              </span>
              <span
                className={`text-primary-base ml-4 text-2xl font-bold transition-transform ${
                  openIndex === index ? 'rotate-180' : ''
                }`}
              >
                {openIndex === index ? '−' : '+'}
              </span>
            </button>
            {openIndex === index && (
              <div className="px-6 py-5 bg-gray-50 border-t border-gray-200">
                <p className="text-text-secondary leading-relaxed">{item.answer}</p>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
