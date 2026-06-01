import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import ProjectCard from '../components/ui/ProjectCard.jsx';

const mockProject = {
  id: 1,
  documentId: 'abc123',
  title: 'My Test Project',
  short_description: 'A project built for testing purposes.',
  tech_stack: ['React', 'Tailwind CSS', 'Vitest'],
  github_url: 'https://github.com/example/project',
  live_url: 'https://project.example.com',
  image: null,
};

const renderCard = (project = mockProject) =>
  render(
    <MemoryRouter>
      <ProjectCard project={project} />
    </MemoryRouter>
  );

describe('ProjectCard', () => {
  it('renders the project title', () => {
    renderCard();
    expect(screen.getByText('My Test Project')).toBeInTheDocument();
  });

  it('renders the short description', () => {
    renderCard();
    expect(screen.getByText('A project built for testing purposes.')).toBeInTheDocument();
  });

  it('renders all tech stack tags', () => {
    renderCard();
    expect(screen.getByText('React')).toBeInTheDocument();
    expect(screen.getByText('Tailwind CSS')).toBeInTheDocument();
    expect(screen.getByText('Vitest')).toBeInTheDocument();
  });

  it('renders GitHub and live demo links when provided', () => {
    renderCard();
    expect(screen.getByRole('link', { name: /github/i })).toHaveAttribute(
      'href',
      'https://github.com/example/project'
    );
    expect(screen.getByRole('link', { name: /live demo/i })).toHaveAttribute(
      'href',
      'https://project.example.com'
    );
  });

  it('hides external links when URLs are not provided', () => {
    const project = { ...mockProject, github_url: null, live_url: null };
    renderCard(project);
    expect(screen.queryByRole('link', { name: /github/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /live demo/i })).not.toBeInTheDocument();
  });

  it('renders an image placeholder SVG when no image is provided', () => {
    renderCard();
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    // The placeholder SVG should be in the DOM
    expect(document.querySelector('svg[aria-hidden="true"]')).toBeInTheDocument();
  });

  it('renders a real image when image URL is provided', () => {
    const project = {
      ...mockProject,
      image: { url: '/uploads/test.jpg' },
    };
    renderCard(project);
    const img = screen.getByRole('img', { name: 'My Test Project' });
    expect(img).toBeInTheDocument();
    expect(img).toHaveAttribute('src', expect.stringContaining('/uploads/test.jpg'));
  });
});
