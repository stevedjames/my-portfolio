export interface Experience {
  id: string
  company_name: string
  role_title: string
  location: string | null
  start_date: string
  end_date: string | null
  is_current: boolean
  show_on_portfolio: boolean
  include_in_resume: boolean
  display_order: number
  created_at: string
  bullets?: ExperienceBullet[]
}

export interface ExperienceBullet {
  id: string
  experience_id: string
  description: string
  display_order: number
  show_on_portfolio: boolean
  include_in_resume: boolean
}

export interface Education {
  id: string
  institution: string
  degree: string
  field: string | null
  specialization: string | null
  start_year: number | null
  end_year: number | null
  cgpa: number | null
  show_on_portfolio: boolean
  include_in_resume: boolean
  display_order: number
}

export interface Skill {
  id: string
  category: string
  skill_name: string
  show_on_portfolio: boolean
  include_in_resume: boolean
  display_order: number
}

export interface Project {
  id: string
  title: string
  description: string | null
  tech_stack: string[]
  show_on_portfolio: boolean
  include_in_resume: boolean
  display_order: number
}

export interface Publication {
  id: string
  title: string
  journal: string | null
  year: number | null
  show_on_portfolio: boolean
  include_in_resume: boolean
}

export interface PortfolioData {
  experience: Experience[]
  education: Education[]
  skills: Skill[]
  projects: Project[]
  publications: Publication[]
}
