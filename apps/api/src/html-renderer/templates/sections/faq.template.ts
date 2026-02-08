export const renderFaqSection = (props: {
    title: string;
    faqs: { question: string; answer: string }[];
}) => `
<section style="padding: 60px 20px; background-color: #f8f9fa;">
    <div class="container">
        <h2 style="font-size: 2.5em; text-align: center; margin-bottom: 40px;">${props.title || 'Frequently Asked Questions'}</h2>
        <div style="max-width: 800px; margin: 0 auto;">
            ${props.faqs.map(faq => `
                <div style="
                    background-color: #fff;
                    padding: 20px;
                    margin-bottom: 15px;
                    border-radius: 8px;
                    box-shadow: 0 2px 8px rgba(0,0,0,0.05);
                ">
                    <h3 style="font-size: 1.2em; margin-top: 0; margin-bottom: 10px; color: #007bff;">${faq.question}</h3>
                    <p style="margin-bottom: 0;">${faq.answer}</p>
                </div>
            `).join('')}
        </div>
    </div>
</section>
`;
