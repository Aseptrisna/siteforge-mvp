export const renderAboutSection = (props: {
    title: string;
    content: string;
    imageUrl?: string;
}) => `
<section style="padding: 60px 20px; background-color: #fff;">
    <div class="container" style="display: flex; flex-wrap: wrap; align-items: center; gap: 40px;">
        ${props.imageUrl ? `
            <div style="flex: 1; min-width: 300px;">
                <img src="${props.imageUrl}" alt="${props.title}" style="border-radius: 8px; box-shadow: 0 4px 8px rgba(0,0,0,0.1);">
            </div>
        ` : ''}
        <div style="flex: 2; min-width: 300px;">
            <h2 style="font-size: 2.5em; margin-bottom: 20px;">${props.title || 'About Us'}</h2>
            <p style="font-size: 1.1em; line-height: 1.8;">${props.content || 'Our story starts here...'}</p>
        </div>
    </div>
</section>
`;
