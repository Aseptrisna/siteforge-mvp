export const renderGallerySection = (props: {
    title: string;
    images: { src: string; alt?: string }[];
}) => `
<section style="padding: 60px 20px; background-color: #fff;">
    <div class="container">
        <h2 style="font-size: 2.5em; text-align: center; margin-bottom: 40px;">${props.title || 'Our Gallery'}</h2>
        <div style="
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 20px;
        ">
            ${props.images.map(image => `
                <div style="
                    border-radius: 8px;
                    overflow: hidden;
                    box-shadow: 0 4px 10px rgba(0,0,0,0.1);
                ">
                    <img src="${image.src}" alt="${image.alt || 'Gallery Image'}" style="width: 100%; height: 200px; object-fit: cover;">
                </div>
            `).join('')}
        </div>
    </div>
</section>
`;
