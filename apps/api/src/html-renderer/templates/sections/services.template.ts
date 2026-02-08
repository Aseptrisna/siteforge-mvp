export const renderServicesSection = (props: {
    title: string;
    services: { name: string; description: string; iconUrl?: string }[];
}) => `
<section style="padding: 60px 20px; background-color: #f8f9fa;">
    <div class="container">
        <h2 style="font-size: 2.5em; text-align: center; margin-bottom: 40px;">${props.title || 'Our Services'}</h2>
        <div style="
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
            gap: 30px;
        ">
            ${props.services.map(service => `
                <div style="
                    background-color: #fff;
                    padding: 30px;
                    border-radius: 8px;
                    box-shadow: 0 2px 10px rgba(0,0,0,0.05);
                    text-align: center;
                ">
                    ${service.iconUrl ? `<img src="${service.iconUrl}" alt="${service.name}" style="width: 60px; height: 60px; margin: 0 auto 20px;"/>` : ''}
                    <h3 style="font-size: 1.5em; margin-bottom: 10px;">${service.name}</h3>
                    <p>${service.description}</p>
                </div>
            `).join('')}
        </div>
    </div>
</section>
`;
