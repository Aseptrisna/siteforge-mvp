export const renderFooterSection = (props: {
    text: string;
    socialLinks?: { platform: string; url: string }[];
}) => `
<footer style="
    background-color: #343a40;
    color: #f8f9fa;
    padding: 40px 20px;
    text-align: center;
    font-size: 0.9em;
">
    <div class="container">
        <p style="margin-bottom: 15px;">${props.text || `&copy; ${new Date().getFullYear()} My Company. All rights reserved.`}</p>
        ${props.socialLinks && props.socialLinks.length > 0 ? `
            <div style="margin-top: 20px;">
                ${props.socialLinks.map(link => `
                    <a href="${link.url}" target="_blank" rel="noopener noreferrer" style="
                        color: #f8f9fa;
                        margin: 0 10px;
                        text-decoration: none;
                        font-weight: bold;
                    ">${link.platform}</a>
                `).join('')}
            </div>
        ` : ''}
    </div>
</footer>
`;
