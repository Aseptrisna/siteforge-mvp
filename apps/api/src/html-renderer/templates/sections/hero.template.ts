export const renderHeroSection = (props: {
    title: string;
    subtitle?: string;
    imageUrl?: string;
    ctaButtonText?: string;
    ctaButtonLink?: string;
}) => `
<section style="
    background-color: #f8f9fa;
    color: #333;
    padding: 60px 20px;
    text-align: center;
    ${props.imageUrl ? `background-image: url(${props.imageUrl}); background-size: cover; background-position: center; color: #fff; text-shadow: 2px 2px 4px rgba(0,0,0,0.5);` : ''}
">
    <div class="container">
        <h1 style="font-size: 3em; margin-bottom: 10px;">${props.title || 'Welcome to Our Site!'}</h1>
        ${props.subtitle ? `<p style="font-size: 1.2em; margin-bottom: 20px;">${props.subtitle}</p>` : ''}
        ${props.ctaButtonText && props.ctaButtonLink ? `
            <a href="${props.ctaButtonLink}" style="
                background-color: #007bff;
                color: white;
                padding: 12px 25px;
                border-radius: 5px;
                text-decoration: none;
                font-weight: bold;
                display: inline-block;
                margin-top: 20px;
            ">${props.ctaButtonText}</a>
        ` : ''}
    </div>
</section>
`;
