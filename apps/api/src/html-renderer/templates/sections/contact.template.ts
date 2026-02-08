export const renderContactSection = (props: {
    title: string;
    whatsappNumber?: string;
    email?: string;
    address?: string;
    googleMapsEmbedUrl?: string; // Embed URL for Google Maps iframe
}) => `
<section style="padding: 60px 20px; background-color: #fff;">
    <div class="container">
        <h2 style="font-size: 2.5em; text-align: center; margin-bottom: 40px;">${props.title || 'Contact Us'}</h2>
        <div style="
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
            gap: 30px;
            max-width: 900px;
            margin: 0 auto;
        ">
            <div style="text-align: center; padding: 20px; background-color: #f8f9fa; border-radius: 8px;">
                ${props.whatsappNumber ? `
                    <p style="font-size: 1.1em; margin-bottom: 10px;">WhatsApp: 
                        <a href="https://wa.me/${props.whatsappNumber.replace(/\D/g, '')}" target="_blank" rel="noopener noreferrer">${props.whatsappNumber}</a>
                    </p>
                ` : ''}
                ${props.email ? `
                    <p style="font-size: 1.1em; margin-bottom: 10px;">Email: 
                        <a href="mailto:${props.email}">${props.email}</a>
                    </p>
                ` : ''}
                ${props.address ? `
                    <p style="font-size: 1.1em; margin-bottom: 10px;">Address: ${props.address}</p>
                ` : ''}
            </div>
            ${props.googleMapsEmbedUrl ? `
                <div style="min-height: 300px; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 10px rgba(0,0,0,0.1);">
                    <iframe
                        src="${props.googleMapsEmbedUrl}"
                        width="100%"
                        height="300"
                        style="border:0;"
                        allowfullscreen=""
                        loading="lazy"
                        referrerpolicy="no-referrer-when-downgrade"
                    ></iframe>
                </div>
            ` : ''}
        </div>
    </div>
</section>
`;
