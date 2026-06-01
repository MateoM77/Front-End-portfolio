// Diccionarios de traducción para el portafolio.
// Idioma por defecto: español (es). Idioma alternativo: inglés (en).

export const translations = {
  es: {
    nav: {
      about: 'Sobre mí',
      skills: 'Habilidades',
      projects: 'Proyectos',
      experience: 'Experiencia',
      contact: 'Contacto',
      products: 'Productos',
      references: 'Referencias',
      toggleMenu: 'Abrir menú',
      switchLanguage: 'Cambiar a inglés',
    },
    hero: {
      welcome: 'Bienvenido a mi portafolio',
      greeting: 'Hola, soy',
      defaultName: 'Tu Nombre',
      defaultTitle: 'Desarrollador Frontend',
      viewWork: 'Ver mi trabajo',
      getInTouch: 'Contáctame',
    },
    about: {
      title: 'Sobre mí',
      subtitle: 'Un poco sobre quién soy y qué hago.',
      defaultName: 'Desarrollador y Diseñador',
      defaultBio:
        'Desarrollador frontend apasionado por crear experiencias web limpias, performantes y centradas en el usuario.',
    },
    skills: {
      title: 'Habilidades',
      subtitle: 'Tecnologías y herramientas con las que trabajo.',
    },
    projects: {
      title: 'Proyectos',
      subtitle: 'Una selección de cosas que he construido.',
      viewCode: 'Código',
      liveDemo: 'Demo en vivo',
    },
    experience: {
      title: 'Experiencia',
      subtitle: 'Dónde he trabajado.',
      present: 'Actualidad',
    },
    references: {
      title: 'Referencias',
      subtitle: 'Personas que pueden hablar sobre mi trabajo.',
      relationship: 'Relación',
    },
    contact: {
      title: 'Contáctame',
      subtitle:
        '¿Tienes un proyecto en mente o solo quieres saludar? Me encantaría escucharte.',
      sayHello: 'Saludar ✉️',
    },
    footer: {
      builtWith: 'Hecho con',
    },
    projectDetail: {
      notFound: 'Proyecto no encontrado.',
      back: '← Volver al portafolio',
      viewCode: 'Ver código',
      liveDemo: 'Demo en vivo',
    },
    products: {
      defaultTitle: 'Productos',
      defaultSubtitle: 'Productos obtenidos desde la API de FakeStore.',
      back: '← Volver al portafolio',
      found: (n) => `${n} productos encontrados`,
      errors: {
        generic: 'Algo salió mal',
        genericDetail: 'Ocurrió un error inesperado.',
        network: 'Sin conexión',
        networkHint:
          'Verifica tu conexión a internet e intenta recargar la página.',
        timeout: 'La solicitud tardó demasiado',
        timeoutHint: 'El servidor está tardando mucho. Inténtalo en un momento.',
        client: (status) => `Error del cliente (${status})`,
        server: (status) => `Error del servidor (${status})`,
        serverHint:
          'La API de FakeStore tiene problemas. Inténtalo más tarde.',
      },
    },
    locale: 'es-ES',
  },
  en: {
    nav: {
      about: 'About',
      skills: 'Skills',
      projects: 'Projects',
      experience: 'Experience',
      contact: 'Contact',
      products: 'Products',
      references: 'References',
      toggleMenu: 'Toggle menu',
      switchLanguage: 'Switch to Spanish',
    },
    hero: {
      welcome: 'Welcome to my portfolio',
      greeting: "Hi, I'm",
      defaultName: 'Your Name',
      defaultTitle: 'Frontend Developer',
      viewWork: 'View My Work',
      getInTouch: 'Get In Touch',
    },
    about: {
      title: 'About Me',
      subtitle: 'A bit about who I am and what I do.',
      defaultName: 'Developer & Designer',
      defaultBio:
        'Passionate frontend developer focused on creating clean, performant, and user-friendly web experiences.',
    },
    skills: {
      title: 'Skills',
      subtitle: 'Technologies and tools I work with.',
    },
    projects: {
      title: 'Projects',
      subtitle: "A selection of things I've built.",
      viewCode: 'Code',
      liveDemo: 'Live Demo',
    },
    experience: {
      title: 'Experience',
      subtitle: "Where I've worked.",
      present: 'Present',
    },
    references: {
      title: 'References',
      subtitle: 'People who can speak about my work.',
      relationship: 'Relationship',
    },
    contact: {
      title: 'Get In Touch',
      subtitle:
        "Have a project in mind or just want to say hi? I'd love to hear from you.",
      sayHello: 'Say Hello ✉️',
    },
    footer: {
      builtWith: 'Built with',
    },
    projectDetail: {
      notFound: 'Project not found.',
      back: '← Back to Portfolio',
      viewCode: 'View Code',
      liveDemo: 'Live Demo',
    },
    products: {
      defaultTitle: 'Products',
      defaultSubtitle: 'Products fetched from FakeStore API.',
      back: '← Back to portfolio',
      found: (n) => `${n} products found`,
      errors: {
        generic: 'Something went wrong',
        genericDetail: 'An unexpected error occurred.',
        network: 'No connection',
        networkHint:
          'Check your internet connection and try refreshing the page.',
        timeout: 'Request timed out',
        timeoutHint: 'The server is taking too long. Try again in a moment.',
        client: (status) => `Client error (${status})`,
        server: (status) => `Server error (${status})`,
        serverHint:
          'The FakeStore API is having issues. Please try again later.',
      },
    },
    locale: 'en-US',
  },
};

export const LANGUAGES = ['es', 'en'];
export const DEFAULT_LANGUAGE = 'es';
