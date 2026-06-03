import React from 'react'
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Font,
} from '@react-pdf/renderer'
import type { Education, Experience, Project, Publication, Skill } from '../types'

// Register standard fonts for ATS compliance
Font.register({
  family: 'Helvetica',
  fonts: [
    { src: 'Helvetica' },
    { src: 'Helvetica-Bold', fontWeight: 'bold' },
    { src: 'Helvetica-Oblique', fontStyle: 'italic' },
  ],
})

// ─── ATS-compliant styles ───────────────────────────────────────────────────
const styles = StyleSheet.create({
  page: {
    fontFamily:      'Helvetica',
    fontSize:        10.5,
    color:           '#1a1a1a',
    backgroundColor: '#ffffff',
    paddingTop:      36,
    paddingBottom:   36,
    paddingLeft:     44,
    paddingRight:    44,
    lineHeight:      1.45,
  },
  // Header
  header: {
    marginBottom: 14,
    borderBottomWidth: 1.5,
    borderBottomColor: '#1a1a1a',
    paddingBottom:  10,
  },
  name: {
    fontSize:    22,
    fontWeight:  'bold',
    marginBottom: 3,
    letterSpacing: -0.3,
  },
  headerMeta: {
    fontSize:   9.5,
    color:      '#444',
    flexDirection: 'row',
    flexWrap:   'wrap',
    gap:        4,
  },
  headerMetaItem: {
    marginRight: 12,
  },
  // Section
  section: {
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize:      11,
    fontWeight:    'bold',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    borderBottomWidth: 0.75,
    borderBottomColor: '#1a1a1a',
    paddingBottom:  3,
    marginBottom:  8,
  },
  // Experience
  expItem: {
    marginBottom: 10,
  },
  expHeader: {
    flexDirection:  'row',
    justifyContent: 'space-between',
    alignItems:     'flex-start',
    marginBottom:   2,
  },
  expRole: {
    fontSize:    10.5,
    fontWeight:  'bold',
  },
  expDateLocation: {
    fontSize:  9.5,
    color:     '#555',
    textAlign: 'right',
  },
  expCompany: {
    fontSize:    10,
    fontStyle:   'italic',
    color:       '#333',
    marginBottom: 4,
  },
  // Bullets
  bulletRow: {
    flexDirection: 'row',
    marginBottom:  2.5,
    paddingLeft:   8,
  },
  bulletDot: {
    width:      12,
    fontSize:   10.5,
    color:      '#1a1a1a',
    flexShrink: 0,
  },
  bulletText: {
    flex:     1,
    fontSize: 10.5,
  },
  // Education
  eduItem: {
    flexDirection:  'row',
    justifyContent: 'space-between',
    marginBottom:   8,
  },
  eduLeft: { flex: 1 },
  eduDegree: {
    fontSize:   10.5,
    fontWeight: 'bold',
  },
  eduField: {
    fontSize: 10,
    color:    '#444',
  },
  eduInstitution: {
    fontSize:  10,
    fontStyle: 'italic',
    color:     '#555',
  },
  eduRight: {
    textAlign: 'right',
    fontSize:  9.5,
    color:     '#555',
  },
  // Skills
  skillRow: {
    flexDirection: 'row',
    marginBottom:  4,
  },
  skillCategory: {
    fontWeight: 'bold',
    fontSize:   10.5,
    width:      130,
    flexShrink: 0,
  },
  skillList: {
    flex:     1,
    fontSize: 10.5,
  },
  // Projects
  projectItem: {
    marginBottom: 9,
  },
  projectTitle: {
    fontSize:   10.5,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  projectTech: {
    fontSize:    9.5,
    color:       '#555',
    marginBottom: 2,
  },
  projectDesc: {
    fontSize: 10.5,
  },
  // Publications
  pubItem: {
    marginBottom: 6,
  },
  pubTitle: {
    fontSize:   10.5,
    fontWeight: 'bold',
  },
  pubJournal: {
    fontSize: 10,
    color:    '#555',
  },
})

// ─── Helper ──────────────────────────────────────────────────────────────────
function formatDate(dateStr: string | null, isCurrent: boolean): string {
  if (isCurrent) return 'Present'
  if (!dateStr) return ''
  const d = new Date(dateStr)
  return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
}

// ─── Props ────────────────────────────────────────────────────────────────────
interface ResumePDFProps {
  experience:   Experience[]
  education:    Education[]
  skills:       Skill[]
  projects:     Project[]
  publications: Publication[]
}

// ─── Component ────────────────────────────────────────────────────────────────
export function ResumePDF({
  experience,
  education,
  skills,
  projects,
  publications,
}: ResumePDFProps) {
  // Group skills by category
  const skillGroups = skills.reduce<Record<string, string[]>>((acc, s) => {
    if (!acc[s.category]) acc[s.category] = []
    acc[s.category].push(s.skill_name)
    return acc
  }, {})

  return (
    <Document
      title="Steve D James — Resume"
      author="Steve D James"
      subject="Data Engineer Resume"
      keywords="Data Engineer, GCP, BigQuery, Python, SQL"
    >
      <Page size="A4" style={styles.page}>

        {/* ── HEADER ─────────────────────────────────────────── */}
        <View style={styles.header}>
          <Text style={styles.name}>Steve D James</Text>
          <View style={styles.headerMeta}>
            <Text style={styles.headerMetaItem}>Data Engineer</Text>
            <Text style={styles.headerMetaItem}>|</Text>
            <Text style={styles.headerMetaItem}>Trivandrum, Kerala</Text>
            <Text style={styles.headerMetaItem}>|</Text>
            <Text style={styles.headerMetaItem}>stevedjames1999@gmail.com</Text>
            <Text style={styles.headerMetaItem}>|</Text>
            <Text style={styles.headerMetaItem}>+91-9947139816</Text>
            <Text style={styles.headerMetaItem}>|</Text>
            <Text style={styles.headerMetaItem}>
              linkedin.com/in/steve-d-james-abaaas1a0
            </Text>
          </View>
        </View>

        {/* ── EXPERIENCE ─────────────────────────────────────── */}
        {experience.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Professional Experience</Text>
            {experience.map(exp => {
              const resumeBullets = (exp.bullets ?? []).filter(b => b.include_in_resume)
              return (
                <View key={exp.id} style={styles.expItem}>
                  <View style={styles.expHeader}>
                    <Text style={styles.expRole}>{exp.role_title}</Text>
                    <Text style={styles.expDateLocation}>
                      {formatDate(exp.start_date, false)} – {formatDate(exp.end_date, exp.is_current)}
                      {exp.location ? `  |  ${exp.location}` : ''}
                    </Text>
                  </View>
                  <Text style={styles.expCompany}>{exp.company_name}</Text>
                  {resumeBullets.map(b => (
                    <View key={b.id} style={styles.bulletRow}>
                      <Text style={styles.bulletDot}>–</Text>
                      <Text style={styles.bulletText}>{b.description}</Text>
                    </View>
                  ))}
                </View>
              )
            })}
          </View>
        )}

        {/* ── SKILLS ─────────────────────────────────────────── */}
        {Object.keys(skillGroups).length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Technical Skills</Text>
            {Object.entries(skillGroups).map(([category, skillNames]) => (
              <View key={category} style={styles.skillRow}>
                <Text style={styles.skillCategory}>{category}:</Text>
                <Text style={styles.skillList}>{skillNames.join(', ')}</Text>
              </View>
            ))}
          </View>
        )}

        {/* ── EDUCATION ──────────────────────────────────────── */}
        {education.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Education</Text>
            {education.map(edu => (
              <View key={edu.id} style={styles.eduItem}>
                <View style={styles.eduLeft}>
                  <Text style={styles.eduDegree}>
                    {edu.degree}{edu.field ? ` — ${edu.field}` : ''}
                  </Text>
                  {edu.specialization && (
                    <Text style={styles.eduField}>
                      Specialization: {edu.specialization}
                    </Text>
                  )}
                  <Text style={styles.eduInstitution}>{edu.institution}</Text>
                </View>
                <View style={styles.eduRight}>
                  <Text>
                    {edu.start_year} – {edu.end_year}
                  </Text>
                  {edu.cgpa && <Text>CGPA: {edu.cgpa}</Text>}
                </View>
              </View>
            ))}
          </View>
        )}

        {/* ── PROJECTS ───────────────────────────────────────── */}
        {projects.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Projects</Text>
            {projects.map(p => (
              <View key={p.id} style={styles.projectItem}>
                <Text style={styles.projectTitle}>{p.title}</Text>
                {p.tech_stack.length > 0 && (
                  <Text style={styles.projectTech}>
                    Technologies: {p.tech_stack.join(', ')}
                  </Text>
                )}
                {p.description && (
                  <Text style={styles.projectDesc}>{p.description}</Text>
                )}
              </View>
            ))}
          </View>
        )}

        {/* ── PUBLICATIONS ───────────────────────────────────── */}
        {publications.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Publications</Text>
            {publications.map(pub => (
              <View key={pub.id} style={styles.pubItem}>
                <Text style={styles.pubTitle}>{pub.title}</Text>
                <Text style={styles.pubJournal}>
                  {pub.journal}
                  {pub.year ? ` · ${pub.year}` : ''}
                </Text>
              </View>
            ))}
          </View>
        )}

      </Page>
    </Document>
  )
}
