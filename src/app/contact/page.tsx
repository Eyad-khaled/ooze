import type { Metadata } from "next";
import { ArtCollage } from "@/components/art/ArtCollage";
import { BranchMap } from "@/components/contact/BranchMap";
import { ContactForm } from "@/components/contact/ContactForm";
import { HoursTable, OpenNowBadge } from "@/components/contact/OpeningHours";
import { PageHero } from "@/components/layout/PageHero";
import { MotionScope } from "@/components/motion/MotionScope";
import { SplitWords } from "@/components/motion/SplitWords";
import { BRANCHES, CONTACT, SOCIALS } from "@/data/site";
import { getProducts } from "@/lib/catalog";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Find us",
  description: "OOZE shops in Zamalek, Maadi, New Cairo and Sheikh Zayed: addresses, opening hours, phone numbers and how to get in touch.",
};

const directionsUrl = (name: string, street: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`OOZE ${street}, ${name}, Cairo`)}`;

const telHref = (phone: string) => `tel:${phone.replace(/\s+/g, "")}`;

export default function ContactPage() {
  return (
    <MotionScope>
      <PageHero
        title="Find us"
        palette={{ bg: "#9e1b3c", fg: "#ffc21a" }}
        intro={
          <>
            <p style={{ color: "#fff8e7" }}>
              Four shops across Cairo, each with a griddle that never really cools down. Walk in, call ahead, or write
              to us below.
            </p>
            <OpenNowBadge />
          </>
        }
        aside={<ArtCollage products={getProducts(["late-shift", "hot-honey-chicken", "mint-lemonade"])} />}
      />

      <section className={styles.shops} aria-labelledby="shops-title">
        <SplitWords text="Four shops" id="shops-title" className={styles.sectionTitle} />
        <div className={styles.shopsGrid}>
          <div className={styles.mapWrap}>
            <BranchMap />
          </div>
          <ul className={styles.branches} data-reveal="stagger">
            {BRANCHES.map((branch) => (
              <li key={branch.slug} id={branch.slug} className={styles.branch}>
                <h3>{branch.name}</h3>
                <p>{branch.street}</p>
                <p className="tabular">{branch.hours}, every day</p>
                <div className={styles.branchActions}>
                  <a href={telHref(branch.phone)} className="btn btn-light">
                    Call {branch.phone}
                  </a>
                  <a href={directionsUrl(branch.name, branch.street)} className={styles.link} target="_blank" rel="noopener noreferrer">
                    Directions<span className="sr-only"> to {branch.name} (opens Google Maps)</span>
                  </a>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className={styles.info} aria-label="Contact details">
        <div data-reveal="rise">
          <h2 className={styles.infoTitle}>Call or email</h2>
          <dl className={styles.details}>
            <div>
              <dt>Orders and questions</dt>
              <dd>
                <a href={telHref(CONTACT.phone)}>{CONTACT.phone}</a>
              </dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd>
                <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
              </dd>
            </div>
            <div>
              <dt>Press</dt>
              <dd>
                <a href={`mailto:${CONTACT.press}`}>{CONTACT.press}</a>
              </dd>
            </div>
          </dl>
        </div>
        <div data-reveal="rise">
          <h2 className={styles.infoTitle}>Kitchen hours</h2>
          <HoursTable />
          <p className={styles.small}>Cairo time. Each shop&apos;s own hours are on its card above.</p>
        </div>
        <div data-reveal="rise">
          <h2 className={styles.infoTitle}>Follow</h2>
          <ul className={styles.socials}>
            {SOCIALS.map((social) => (
              <li key={social.name}>
                <a href={social.href} target="_blank" rel="noopener noreferrer">
                  <span>{social.name}</span>
                  <small>{social.handle}</small>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="write" className={styles.write} aria-labelledby="write-title">
        <div className={styles.writeIntro}>
          <SplitWords text="Write to us" id="write-title" className={styles.sectionTitle} />
          <p data-reveal="rise">
            Something wrong with an order, a burger you loved, or a party of forty to feed? Tell us and we&apos;ll get
            back to you within a day.
          </p>
        </div>
        <ContactForm />
      </section>
    </MotionScope>
  );
}
