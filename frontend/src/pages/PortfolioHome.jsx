import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { api, formatApiError } from "../lib/api";
import Navbar from "../components/Navbar";
import { Github, Linkedin, Twitter, Mail, MapPin, Phone, ArrowUpRight, Download } from "lucide-react";
import { toast } from "sonner";

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
};

export default function PortfolioHome() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/content")
      .then((r) => setData(r.data))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center text-muted-foreground">
        Loading…
      </div>
    );

  const profile = data?.profile || {};
  const projects = data?.projects || [];
  const skills = data?.skills || [];
  const experiences = data?.experiences || [];

  return (
    <div id="top" className="min-h-screen bg-background text-foreground">
      <Navbar name={profile.name} />

      {/* Hero */}
      <section className="container-x section-y" data-testid="hero-section">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
          <motion.div {...fadeUp} className="lg:col-span-7 order-2 lg:order-1">
            {profile.available_for_work && (
              <div className="inline-flex items-center gap-2 overline mb-6" data-testid="hero-available-badge">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
                </span>
                Available for work
              </div>
            )}
            <h1 className="font-display font-black text-5xl sm:text-6xl lg:text-7xl leading-[0.95] tracking-tighter">
              {profile.name}
              <span className="block text-muted-foreground font-bold mt-3 text-3xl sm:text-4xl lg:text-5xl">
                {profile.role}
              </span>
            </h1>
            <p className="mt-8 text-base md:text-lg text-muted-foreground max-w-xl leading-relaxed">
              {profile.tagline}
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <a
                href="#contact"
                data-testid="hero-cta-contact"
                className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-6 py-3 rounded-full text-sm font-medium hover:bg-primary/90 active:scale-95 transition"
              >
                Contact me
                <ArrowUpRight className="h-4 w-4" />
              </a>
              {profile.cv_url && (
                <a
                  href={profile.cv_url}
                  target="_blank"
                  rel="noreferrer"
                  data-testid="hero-cta-cv"
                  className="inline-flex items-center gap-2 border border-border px-6 py-3 rounded-full text-sm font-medium hover:bg-secondary active:scale-95 transition"
                >
                  Download CV
                  <Download className="h-4 w-4" />
                </a>
              )}
            </div>
            <div className="mt-10 flex items-center gap-5 text-muted-foreground">
              {profile.social?.github && (
                <a href={profile.social.github} target="_blank" rel="noreferrer" aria-label="GitHub" data-testid="social-github">
                  <Github className="h-5 w-5 hover:text-foreground transition-colors" />
                </a>
              )}
              {profile.social?.linkedin && (
                <a href={profile.social.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn" data-testid="social-linkedin">
                  <Linkedin className="h-5 w-5 hover:text-foreground transition-colors" />
                </a>
              )}
              {profile.social?.twitter && (
                <a href={profile.social.twitter} target="_blank" rel="noreferrer" aria-label="Twitter" data-testid="social-twitter">
                  <Twitter className="h-5 w-5 hover:text-foreground transition-colors" />
                </a>
              )}
            </div>
          </motion.div>

          {profile.avatar_url && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8 }}
              className="lg:col-span-5 order-1 lg:order-2 relative"
            >
              <div className="relative aspect-[4/5] max-h-[60vh] lg:max-h-none w-full overflow-hidden rounded-2xl border border-border">
                <img
                  src={profile.avatar_url}
                  alt={profile.name}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 ring-1 ring-inset ring-foreground/5" />
              </div>
              <div className="absolute -bottom-4 -left-4 bg-background border border-border px-4 py-2 rounded-full overline">
                {profile.location}
              </div>
            </motion.div>
          )}
        </div>
      </section>

      <div className="hairline container-x" />

      {/* About */}
      <section id="about" className="container-x section-y" data-testid="about-section">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <motion.div {...fadeUp} className="md:col-span-4">
            <div className="overline mb-4">01 — About</div>
            <h2 className="font-display font-black text-3xl md:text-4xl lg:text-5xl tracking-tight">
              A little about me.
            </h2>
          </motion.div>
          <motion.div {...fadeUp} className="md:col-span-8 space-y-6">
            <p className="text-lg leading-relaxed">{profile.bio}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6 border-t border-border">
              {profile.email && (
                <div className="flex items-center gap-3">
                  <Mail className="h-4 w-4 text-primary" />
                  <div>
                    <div className="overline">Email</div>
                    <div className="text-sm">{profile.email}</div>
                  </div>
                </div>
              )}
              {profile.phone && (
                <div className="flex items-center gap-3">
                  <Phone className="h-4 w-4 text-primary" />
                  <div>
                    <div className="overline">Phone</div>
                    <div className="text-sm">{profile.phone}</div>
                  </div>
                </div>
              )}
              {profile.location && (
                <div className="flex items-center gap-3">
                  <MapPin className="h-4 w-4 text-primary" />
                  <div>
                    <div className="overline">Location</div>
                    <div className="text-sm">{profile.location}</div>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      <div className="hairline container-x" />

      {/* Skills */}
      <section id="skills" className="container-x section-y" data-testid="skills-section">
        <motion.div {...fadeUp} className="mb-12">
          <div className="overline mb-4">02 — Skills</div>
          <h2 className="font-display font-black text-3xl md:text-4xl lg:text-5xl tracking-tight">
            Tools I work with.
          </h2>
        </motion.div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {["Frontend", "Backend", "Tools"].map((cat) => {
            const items = skills.filter((s) => s.category === cat);
            if (!items.length) return null;
            return (
              <motion.div
                {...fadeUp}
                key={cat}
                className="border border-border rounded-xl p-6 md:p-8 bg-card hover:-translate-y-1 transition-transform duration-300"
                data-testid={`skill-category-${cat.toLowerCase()}`}
              >
                <div className="overline mb-6">{cat}</div>
                <div className="flex flex-wrap gap-2">
                  {items.map((s) => (
                    <span
                      key={s.id}
                      className="px-3 py-1.5 rounded-full border border-border text-sm bg-background"
                    >
                      {s.name}
                    </span>
                  ))}
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      <div className="hairline container-x" />

      {/* Projects */}
      <section id="projects" className="container-x section-y" data-testid="projects-section">
        <motion.div {...fadeUp} className="mb-12 flex items-end justify-between flex-wrap gap-4">
          <div>
            <div className="overline mb-4">03 — Selected work</div>
            <h2 className="font-display font-black text-3xl md:text-4xl lg:text-5xl tracking-tight">
              Things I've built.
            </h2>
          </div>
          <div className="overline">{projects.length} projects</div>
        </motion.div>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8">
          {projects.map((p, i) => (
            <motion.article
              {...fadeUp}
              key={p.id}
              className={`group ${
                i % 3 === 0 ? "md:col-span-8" : i % 3 === 1 ? "md:col-span-4" : "md:col-span-12"
              }`}
              data-testid={`project-card-${p.id}`}
            >
              <a
                href={p.project_url || p.github_url || "#"}
                target="_blank"
                rel="noreferrer"
                className="block"
              >
                {p.image_url && (
                  <div className="aspect-[16/10] overflow-hidden rounded-xl border border-border mb-5">
                    <img
                      src={p.image_url}
                      alt={p.title}
                      className="h-full w-full object-cover group-hover:scale-[1.03] transition-transform duration-700"
                    />
                  </div>
                )}
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-display font-bold text-xl md:text-2xl tracking-tight group-hover:text-primary transition-colors">
                      {p.title}
                    </h3>
                    <p className="text-muted-foreground mt-2 text-sm leading-relaxed max-w-2xl">
                      {p.description}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {p.tech_stack?.map((t) => (
                        <span key={t} className="text-xs font-mono text-muted-foreground">
                          {t}
                        </span>
                      )).reduce((prev, curr, idx) => idx === 0 ? [curr] : [...prev, <span key={`dot-${idx}`} className="text-muted-foreground/40">·</span>, curr], [])}
                    </div>
                  </div>
                  <ArrowUpRight className="h-5 w-5 text-muted-foreground group-hover:text-primary group-hover:rotate-45 transition-all shrink-0" />
                </div>
              </a>
            </motion.article>
          ))}
        </div>
      </section>

      <div className="hairline container-x" />

      {/* Experience */}
      <section id="experience" className="container-x section-y" data-testid="experience-section">
        <motion.div {...fadeUp} className="mb-12">
          <div className="overline mb-4">04 — Journey</div>
          <h2 className="font-display font-black text-3xl md:text-4xl lg:text-5xl tracking-tight">
            Experience & Education.
          </h2>
        </motion.div>
        <div className="relative pl-6 border-l border-border space-y-10">
          {experiences.map((e) => (
            <motion.div {...fadeUp} key={e.id} className="relative" data-testid={`experience-${e.id}`}>
              <span className="absolute -left-[29px] top-2 h-3 w-3 rounded-full bg-primary ring-4 ring-background" />
              <div className="flex flex-wrap items-baseline gap-3">
                <span className="overline">
                  {e.start_date} — {e.end_date || "Present"}
                </span>
                <span className="overline text-primary">{e.type === "work" ? "Work" : "Education"}</span>
              </div>
              <h3 className="font-display font-bold text-xl md:text-2xl mt-2">{e.title}</h3>
              <div className="text-muted-foreground text-sm mt-1">{e.organization}</div>
              {e.description && (
                <p className="mt-3 text-muted-foreground max-w-2xl leading-relaxed">{e.description}</p>
              )}
            </motion.div>
          ))}
        </div>
      </section>

      <div className="hairline container-x" />

      {/* Contact */}
      <ContactSection email={profile.email} />

      <footer className="container-x py-10 flex flex-wrap items-center justify-between gap-4 border-t border-border">
        <div className="overline">© {new Date().getFullYear()} {profile.name}</div>
        <div className="overline">Built with React · FastAPI · MongoDB</div>
      </footer>
    </div>
  );
}

function ContactSection({ email }) {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [sending, setSending] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      await api.post("/contacts", form);
      toast.success("Message sent. I'll get back to you soon.");
      setForm({ name: "", email: "", message: "" });
    } catch (err) {
      toast.error(formatApiError(err));
    } finally {
      setSending(false);
    }
  };

  return (
    <section id="contact" className="container-x section-y" data-testid="contact-section">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
        <motion.div {...fadeUp} className="md:col-span-5">
          <div className="overline mb-4">05 — Contact</div>
          <h2 className="font-display font-black text-3xl md:text-4xl lg:text-5xl tracking-tight">
            Let's build something.
          </h2>
          <p className="mt-6 text-muted-foreground leading-relaxed">
            Have a project in mind, or just want to say hi? Drop a line — I read every message.
          </p>
          {email && (
            <a
              href={`mailto:${email}`}
              className="mt-8 inline-flex items-center gap-2 text-lg font-display font-bold hover:text-primary transition-colors"
              data-testid="contact-email-link"
            >
              <Mail className="h-5 w-5" />
              {email}
            </a>
          )}
        </motion.div>

        <motion.form
          {...fadeUp}
          onSubmit={onSubmit}
          className="md:col-span-7 space-y-6"
          data-testid="contact-form"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="overline block mb-2">Name</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                data-testid="contact-input-name"
                className="w-full bg-transparent border-b border-border py-3 focus:outline-none focus:border-primary transition-colors"
                placeholder="Your name"
              />
            </div>
            <div>
              <label className="overline block mb-2">Email</label>
              <input
                required
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                data-testid="contact-input-email"
                className="w-full bg-transparent border-b border-border py-3 focus:outline-none focus:border-primary transition-colors"
                placeholder="you@mail.com"
              />
            </div>
          </div>
          <div>
            <label className="overline block mb-2">Message</label>
            <textarea
              required
              rows={5}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              data-testid="contact-input-message"
              className="w-full bg-transparent border-b border-border py-3 focus:outline-none focus:border-primary transition-colors resize-none"
              placeholder="Tell me a bit about your project…"
            />
          </div>
          <button
            type="submit"
            disabled={sending}
            data-testid="contact-submit-button"
            className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-6 py-3 rounded-full text-sm font-medium hover:bg-primary/90 active:scale-95 transition disabled:opacity-60"
          >
            {sending ? "Sending…" : "Send message"}
            <ArrowUpRight className="h-4 w-4" />
          </button>
        </motion.form>
      </div>
    </section>
  );
}
