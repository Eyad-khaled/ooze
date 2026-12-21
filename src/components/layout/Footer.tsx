import Link from "next/link";
import { CATEGORIES } from "@/data/categories";
import { BRANCHES, CONTACT, SOCIALS } from "@/data/site";
import styles from "./Footer.module.css";

export const Footer = () => (
  <footer className={styles.footer}>
    <div className={styles.grid}>
      <div className={styles.col}>
        <h2 className={styles.heading}>Eat</h2>
        <ul>
          <li>
            <Link href="/menu">Full menu</Link>
          </li>
          {CATEGORIES.map((category) => (
            <li key={category.slug}>
              <Link href={`/category/${category.slug}`}>{category.name}</Link>
            </li>
          ))}
        </ul>
      </div>
      <div className={styles.col}>
        <h2 className={styles.heading}>Visit</h2>
        <ul>
          {BRANCHES.map((branch) => (
            <li key={branch.slug}>
              <Link href={`/contact#${branch.slug}`}>
                {branch.name}, <span>{branch.hours}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <div className={styles.col}>
        <h2 className={styles.heading}>Talk</h2>
        <ul>
          <li>
            <a href={`tel:${CONTACT.phone.replace(/\s/g, "")}`}>{CONTACT.phone}</a>
          </li>
          <li>
            <Link href="/contact#write">Send us a message</Link>
          </li>
          <li>
            <Link href="/about">Our story</Link>
          </li>
        </ul>
      </div>
      <div className={styles.col}>
        <h2 className={styles.heading}>Follow</h2>
        <ul>
          {SOCIALS.map((social) => (
            <li key={social.name}>
              <a href={social.href} target="_blank" rel="noreferrer">
                {social.name} <span>{social.handle}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>

    <p className={styles.wordmark} aria-hidden="true">
      OOZE
    </p>

    <div className={styles.base}>
      <p>Smash burgers, Cairo.</p>
      <p>
        A restaurant concept: the brand, menu, prices, branches and handles are sample content, and orders
        aren&apos;t taken online.
      </p>
    </div>
  </footer>
);
