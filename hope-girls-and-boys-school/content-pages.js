const posts = [
  {
    slug: 'choosing-a-school-in-arusha',
    title: 'Choosing a school in Arusha: questions worth asking',
    category: 'For parents',
    image: 'MG_3136-scaled.jpg',
    alt: 'Students seated together in a classroom',
    lead: 'Finding the right school begins with understanding your child and asking clear questions about the day they will experience.',
    body: `<p>Every family brings different hopes to a school search. Some parents are thinking about a child’s first classroom. Others are comparing the move into primary education or looking for a community that feels right.</p><h2>Start with your child</h2><p>Think about what helps your child feel safe, curious and ready to learn. A school visit is a good time to notice how children and adults interact, how the spaces are used, and whether you can picture your child there.</p><h2>Ask about everyday details</h2><p>Ask how the school day is organised, what learning looks like at your child’s age, how teachers communicate with families, and what support is available when a child needs help. If transport matters to your family, ask about routes, pick-up arrangements and current availability.</p><h2>Understand the practicalities</h2><p>Before making a decision, ask for current admissions steps, fees, payment arrangements, school hours and term dates. Policies and availability can change, so confirm details directly with each school.</p><p>Hope Girls and Boys School welcomes children aged two to thirteen at its campus in Matevesi, Kisongo, around a 30-minute drive from Arusha. Families can contact the school to ask questions or arrange a visit.</p>`
  },
  {
    slug: 'come-and-meet-hope',
    title: 'Come and meet the Hope school community',
    category: 'Life at Hope',
    image: 'MG_2991-scaled.jpg',
    alt: 'Students and staff gathered at the school',
    lead: 'A first visit is a chance for families to get to know the people, place and routines behind a school.',
    body: `<p>Hope Girls and Boys School is in Matevesi, Kisongo, about a 30-minute drive from Arusha. The school serves children aged two to thirteen and describes its community as including students, teachers, administrators, volunteers and families.</p><p>Mr. Lucas Mhina founded Hope School for Boys and Girls in 2018 as a learning centre and school for children from low- and middle-income families. The school’s published description speaks of value-based education and a belief in each student’s ability to contribute to Tanzania and Africa’s future.</p><h2>What you can do on a visit</h2><p>Meet with the school team, ask about the age group your child would join, and learn how to apply. Parents may also ask about the school day, transport options, fees, current term dates and the support available to children as they settle in.</p><p>Hope Girls and Boys School says it provides a daily door-to-door minibus service for Arusha residents. Please contact the school to confirm routes and availability for your area.</p><p>To ask a question, call (+255) 784 360 721 or email office@hopegirlsandboys.school.</p>`
  },
  {
    slug: 'make-the-most-of-a-school-visit',
    title: 'Make the most of your school visit',
    category: 'For parents',
    image: 'B4A_8760-768x513.jpg',
    alt: 'Children taking part in an outdoor school activity',
    lead: 'A little preparation can help parents leave a school visit with the information they need.',
    body: `<p>Visiting a school gives your family a chance to look around, meet staff and talk through the details that matter to you. Before you go, write down your questions and bring any information you want the school team to know about your child.</p><h2>Questions you may want to ask</h2><ul><li>Which class or age group would be appropriate for my child?</li><li>What does a typical school day include?</li><li>How will teachers keep parents informed?</li><li>What are the current application steps, fees and payment arrangements?</li><li>What transport options are available for our area?</li><li>What should my child bring on the first day?</li></ul><h2>Look, listen and take notes</h2><p>Notice how the visit feels for your child. Ask whether a classroom observation or child visit is possible. The published Hope application guide mentions a parent visit that includes classroom observation, and a child visit for toddler through first grade. Ask the school to confirm the current process for your child’s age.</p><p>After the visit, compare the answers with your family’s priorities. If you still have questions, contact the admissions team before making a decision.</p>`
  }
];

export function renderBlog({ wrap, pageIntro, link }) {
  return wrap(`${pageIntro('Notes for families', 'Stories & guides', 'Thoughtful information for parents exploring early learning, primary school and life at Hope.')}<section class="content-wrap"><div class="blog-grid">${posts.map(post => `<article class="blog-card"><img src="/assets/school/${post.image}" alt="${post.alt}" loading="lazy"><div class="blog-card-copy"><span class="blog-meta">${post.category}</span><h2>${post.title}</h2><p>${post.lead}</p>${link('Read article →', `/blog/${post.slug}/`, 'text-link')}</div></article>`).join('')}</div><p class="draft-note">New editorial drafts based on the information currently published by the school. Please review and approve them before publication.</p></section>`);
}

export function renderBlogArticle(path, { wrap, pageIntro, link }) {
  const slug = path.split('/').filter(Boolean).at(-1);
  const post = posts.find(item => item.slug === slug);
  if (!post) return wrap(`${pageIntro('Stories & guides', 'Article not found')}`);
  return wrap(`${pageIntro(post.category, post.title, post.lead)}<article class="content-wrap prose blog-article"><img class="article-photo" src="/assets/school/${post.image}" alt="${post.alt}"><p class="blog-meta">${post.category}</p>${post.body}<p class="draft-note">Draft for school review. Please confirm all school-specific details before publication.</p>${link('← Back to stories', '/blog/', 'text-link')}</article>`);
}

export function renderPrograms({ wrap, pageIntro, link }) {
  return wrap(`${pageIntro('Volunteers and Partners', 'Get Involve', 'Volunteers are welcome to come and help with the development of our school.')}<section class="content-wrap"><div class="split volunteer-split"><div class="prose"><h2>Volunteers</h2><p>Volunteers are welcome to come and help with the development of our school.</p><p>While you’re here, you’ll be able to enjoy the best of cultural, wildlife, walking, and mountain hiking tourism while also helping the local community. Your efforts and experience are put to good use, benefiting the communities to which you will be assigned.</p><h2>Partner Schools</h2><p>Hope Girls and Boys School is looking for sister school partners in other parts of the world with whom we can form a sister school relationship, as well as student educational trips, sports tourism trips, and cultural exchange programs.</p>${link('Ask about volunteering or partnership ↗', 'mailto:office@hopegirlsandboys.school', 'button dark')}</div><img class="donation-photo" src="/assets/school/donations-picture-for-website-pcjvn1qn6s6a643gpmlewyx6b3jl7xygyfpe9v730c.jpg" alt="School supplies prepared for donation" loading="lazy"></div><div class="donation-panel"><h2>Donate</h2><p>Thank you for your generous donation; it keeps us going!</p><p>Your contribution allows The School of Hope Girls and Boys School to continue its mission of eradicating poverty through education. We want to help disadvantaged, bright students in the Arusha Region become Tanzania’s future moral and intellectual leaders. Your gift will help deserving students reach their full potential by providing them with a free, high-quality education, daily hot meals, safe housing, transportation, and much more. Your generosity is greatly appreciated, and it will be treated with extreme caution.</p><p class="draft-note">Donation methods and safeguarding details were not provided on the source page. Contact the school to confirm how to donate. Do not send money through this preview.</p>${link('Contact the school ↗', 'mailto:office@hopegirlsandboys.school', 'button primary')}</div></section>`);
}

export const blogTitles = posts.map(post => ({ title: post.title, slug: post.slug }));

