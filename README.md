# 💻 Ankit Bhukar — Portfolio v2

The second version of my personal portfolio: an editorial, dark redesign built with **React**, **Framer Motion** and a hand-written **WebGL2** point-cloud portrait.

🌐 **Live site:** [ankit-portfolio-v2.vercel.app](https://ankit-portfolio-v2.vercel.app)

---

## 🚀 Features

* 🧑‍🎨 **Point-cloud portrait hero** — about 140,000 dots drawn with raw WebGL2. They fly in on load, sit in front of a giant serif wordmark, follow the cursor and spring back, and ripple on click or tap
* ✍️ **Editorial type** — Bodoni Moda display serif, Inter for text, JetBrains Mono for labels
* ⏳ **Intro loader** with a dot-matrix counter
* 🖱️ **Custom cursor**, full-screen menu, scroll progress bar, film grain and smooth page transitions
* 💼 **Project index** with floating hover previews and filters
* 📄 **Resume, About, Skills, Gallery, Certificates, Blog** and **Contact** pages
* 📨 Contact form powered by **EmailJS**
* 📱 Responsive down to small phones; respects *reduced motion*; falls back to a still 2D drawing without WebGL2

---

## 🛠️ Tech Stack

| Category            | Tools / Libraries                           |
| ------------------- | ------------------------------------------- |
| **Frontend**        | React 18, JavaScript (ES6+), CSS            |
| **Graphics**        | WebGL2 (custom shaders), Canvas 2D fallback |
| **Animation**       | Framer Motion                               |
| **Routing**         | React Router                                |
| **Build Tool**      | Vite                                        |
| **Contact Form**    | EmailJS                                     |
| **Portrait data**   | Python (Pillow, NumPy, SciPy, scikit-learn) |
| **Deployment**      | Vercel                                      |

---

## ⚙️ Setup Instructions

To run this project locally:

```bash
# 1️⃣ Clone the repository
git clone https://github.com/AnkitBhukarr/Ankit_Portfolio_v2.git

# 2️⃣ Navigate to project directory
cd Ankit_Portfolio_v2

# 3️⃣ Install dependencies
npm install

# 4️⃣ Add your EmailJS keys for the contact form
cp .env.example .env   # then fill in the three values

# 5️⃣ Run development server
npm run dev
```

Now open [http://localhost:5173](http://localhost:5173) in your browser 🚀

To make a production build, run `npm run build` (output goes to `dist/`) and `npm run preview` to check it locally.

---

## 🧑‍🎨 The portrait

The hero reads one small image, `public/hero/portrait-map.png`, that packs brightness, depth and a cut-out mask into its colour channels. It is generated from `scripts/portrait-source.jpg`:

```bash
pip install pillow numpy scipy scikit-learn
python scripts/portrait-map.py
```

To use a different photo, replace `scripts/portrait-source.jpg`, retrace the outline and head position at the top of `scripts/portrait-map.py`, and copy the `FACE_X` value it prints into `src/components/PointPortrait.jsx`.

---

## 🌟 Deployment

Deployed on **Vercel** (Vite preset: build command `npm run build`, output directory `dist`).
Every push to the `main` branch triggers an automatic rebuild and deployment.

* The EmailJS keys (`VITE_EMAILJS_SERVICE_ID`, `VITE_EMAILJS_TEMPLATE_ID`, `VITE_EMAILJS_PUBLIC_KEY`) go in **Vercel → Project → Settings → Environment Variables**, not in the repo. Redeploy after adding them.
* `vercel.json` sends every route to `index.html`, so pages like `/about` work when opened directly or refreshed.

---

## 📬 Contact

If you’d like to collaborate or just say hi 👋, feel free to reach out!

* 📧 **Email:** [ankitbhukar815@gmail.com](mailto:ankitbhukar815@gmail.com)
* 💼 **LinkedIn:** [linkedin.com/in/ankit-bhukar-4525ab324/](https://www.linkedin.com/in/ankit-bhukar-4525ab324/)

---

### 🏁 License

This project is open source and available under the [MIT License](LICENSE).
Feel free to fork, use, and build upon it ⭐
