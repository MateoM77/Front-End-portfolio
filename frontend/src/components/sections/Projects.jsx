import { motion } from 'framer-motion';
import { useProjects } from '../../hooks/useProjects.js';
import SectionTitle from '../ui/SectionTitle.jsx';
import ProjectCard from '../ui/ProjectCard.jsx';
import LoadingSpinner from '../ui/LoadingSpinner.jsx';
import { useT } from '../../i18n/LanguageContext.jsx';

const FALLBACK_PROJECTS = [
  {
    id: 1,
    title: 'Portfolio Website',
    short_description: 'Personal portfolio built with React 18 and Strapi CMS.',
    tech_stack: ['React', 'Strapi', 'Tailwind CSS'],
    github_url: '#',
    live_url: '#',
    image: null,
  },
  {
    id: 2,
    title: 'E-commerce App',
    short_description: 'Full-stack shopping application with cart and checkout flow.',
    tech_stack: ['React', 'Node.js', 'PostgreSQL'],
    github_url: '#',
    live_url: null,
    image: null,
  },
  {
    id: 3,
    title: 'Task Manager',
    short_description: 'Kanban board with drag-and-drop and real-time collaboration.',
    tech_stack: ['React', 'Socket.io', 'Express'],
    github_url: '#',
    live_url: '#',
    image: null,
  },
];

export default function Projects() {
  const { projects, loading } = useProjects();
  const display = projects.length > 0 ? projects : FALLBACK_PROJECTS;
  const t = useT();

  return (
    <section id="projects" className="py-24 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto">
        <SectionTitle title={t.projects.title} subtitle={t.projects.subtitle} />

        {loading ? (
          <LoadingSpinner />
        ) : (
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={{
              hidden: {},
              visible: { transition: { staggerChildren: 0.1 } },
            }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {display.map((project) => (
              <motion.div
                key={project.id}
                variants={{
                  hidden: { opacity: 0, y: 20 },
                  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
                }}
              >
                <ProjectCard project={project} />
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </section>
  );
}
