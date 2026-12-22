console.log('IT\'s ALIVE!');

function $$(selector, context = document) {
    return Array.from(context.querySelectorAll(selector));
}

//let navLinks = $$("nav a");
//let currentLink = navLinks.find(
//    (a) => a.host === location.host && a.pathname === location.pathname,
//);

//currentLink?.classList.add("current");

let pages = [
    { url: '', title: 'Home' },
    { url: 'projects/', title: 'Projects' },
    { url: 'contact/', title: 'Contact' },
    { url: 'cv/', title: 'Resume' },
    { url: 'meta/', title: 'Meta' },
    { url: 'https://github.com/eatangit', title: 'GitHub' }
]

const BASE_PATH = new URL('.', import.meta.url).pathname;

let nav = document.createElement('nav');
document.body.prepend(nav);

for (let p of pages) {
    let url = p.url;
    let title = p.title;

    url = !url.startsWith('http') ? BASE_PATH + url : url;

    let a = document.createElement('a');
    a.href = url;
    a.textContent = title;
    nav.append(a);

    if (a.host === location.host && a.pathname === location.pathname) {
        a.classList.add('current');
    }
    if (a.host !== location.host) {
        a.target = "_blank";
    }
}

document.body.insertAdjacentHTML(
    'afterbegin',
    `
          <label class="color-scheme">
                  Theme:
                  <select>
                          <option value="light dark">Automatic (${matchMedia('(prefers-color-scheme: dark)').matches ? 'Dark' : 'Light'})</option>
                          <option value="light">Light</option>
                          <option value="dark">Dark</option>
                  </select>
          </label>`,
);

let select = document.querySelector('.color-scheme select');

function setColorScheme(colorScheme) {
    document.documentElement.style.setProperty('color-scheme', colorScheme);
    select.value = colorScheme;
}

if ('colorScheme' in localStorage) {
    setColorScheme(localStorage.colorScheme);
}

select.addEventListener('input', function (event) {
    console.log('color scheme changed to', event.target.value);
    setColorScheme(event.target.value);
    localStorage.colorScheme = event.target.value;
});

let form = document.querySelector('form');

form?.addEventListener('submit', function (event) {
    event.preventDefault();
    let data = new FormData(form);
    let url = form.action + '?';
    let params = [];

    for (let [name, value] of data) {
        params.push(name + "=" + encodeURIComponent(value));
    }

    url += params.join('&');
    location.href = url;
});

export async function fetchJSON(url) {
  try {
    // Fetch the JSON file from the given URL
    const response = await fetch(url);

    if (!response.ok) {
        throw new Error(`Failed to fetch projects: ${response.statusText}`);
    }
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching or parsing JSON data:', error);
  }
}

export function renderProjects(projects, containerElement, headingLevel = 'h2') {
    // Make sure we were given a real DOM element
    if (!containerElement) {
      console.error('renderProjects: container element not found');
      return;
    }

    // Only allow h1–h6; fall back to h2 otherwise
    if (!/^h[1-6]$/.test(headingLevel)) {
      headingLevel = 'h2';
    }

    // Clear out anything already in the container
    containerElement.innerHTML = '';

    // Show a message if there are no projects
    if (!projects || projects.length === 0) {
      containerElement.innerHTML = '<p>No projects to display.</p>';
      return;
    }

    for (let project of projects) {
      const article = document.createElement('article');

      // Link the title and image to the project when it has a url
      const open = project.url ? `<a href="${project.url}" target="_blank" rel="noopener">` : '';
      const close = project.url ? '</a>' : '';

      article.innerHTML = `
        <${headingLevel}>${open}${project.title}${close}</${headingLevel}>
        ${open}<img src="${new URL(project.image, import.meta.url).href}" alt="${project.title}">${close}
        <div>
            <p>${project.description}</p>
            <p class = "project-year">c. ${project.year}</p>
        </div>
      `;

      containerElement.appendChild(article);
    }
}

export async function fetchGitHubData(username) {
    return fetchJSON(`https://api.github.com/users/${username}`);
}