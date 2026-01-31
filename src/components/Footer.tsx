import styles from '@/styles/Footer.module.scss';

export default function Footer() {
    const currentYear = new Date().getFullYear();

    return (
        <footer className={styles.footer}>
            <div className={styles.container}>
                <div className={styles.copyright}>
                    &copy; {currentYear} YES INDIA SCHOOLS, Run by YES India Foundation
                </div>
                <div className={styles.developer}>
                    <span>Designed and Developed by</span>
                    <a href="https://cyberduce.com" target="_blank" rel="noopener noreferrer">
                        <img
                            src="/images/cyberduce.png"
                            alt="Cyberduce"
                            className={styles.logo}
                        />
                    </a>
                </div>
            </div>
        </footer>
    );
}
