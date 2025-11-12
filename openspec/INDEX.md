# OpenSpec Documentation Index

## 📋 Quick Navigation

### Project Overview
- **project.md** - Project context, tech stack, conventions, constraints
- **mapping-architecture.md** - Technical architecture for FHIR-to-ONEISS conversion
- **README.md** - Quick reference guide and implementation checklist

### Proposals
- **proposals/001-initial-fhir-mapping.md** - Initial implementation proposal (4-week plan)

## 🚀 Getting Started

1. **Read project.md** to understand the project context and constraints
2. **Review mapping-architecture.md** for detailed technical design
3. **Check proposals/** for implementation plans
4. **Use README.md** as a quick reference during development

## 🗂️ Directory Structure

```
openspec/
├── project.md                    # 🏗️ Project overview
├── mapping-architecture.md       # 🏗️ Technical architecture
├── README.md                     # 📖 Quick reference guide
├── INDEX.md                      # 📍 This file
└── proposals/
    └── 001-initial-fhir-mapping.md  # 📋 Implementation proposal
```

## 📖 Documentation by Purpose

### I need to understand...
- **What this project does** → Read [project.md](#purpose-section)
- **How the mapping works** → Read [mapping-architecture.md](#overview)
- **What needs to be built first** → Read [proposals/001-initial-fhir-mapping.md](#phase-1-infrastructure)
- **What reference tables are needed** → Read [README.md](#reference-tables-required)

### I'm implementing...
- **Reference table loader** → See [mapping-architecture.md#reference-data-management](#reference-data-management)
- **FHIR client** → See [mapping-architecture.md#fhir-data-retrieval-layer](#fhir-data-retrieval-layer)
- **Patient mapper** → See [mapping-architecture.md#patient--personal-information](#patient--personal-information)
- **XML generator** → See [mapping-architecture.md#xml-generator](#xml-generator)

### I need to test...
- **What test cases to create** → See [mapping-architecture.md#test-cases-to-create](#test-cases-to-create)
- **Testing strategy** → See [project.md#testing-strategy](#testing-strategy)

## 🔄 Workflow for Developers

When starting work on a new feature:

1. **Check for existing proposals** in `proposals/` directory
2. **Review related architecture** in `mapping-architecture.md`
3. **Update OpenSpec docs** before writing code
4. **Follow conventions** from `project.md`
5. **Add tests** as described in architecture docs

## 🤝 Contributing to OpenSpec

### When to update OpenSpec

- [ ] Starting a new implementation phase
- [ ] Making architectural changes
- [ ] Adding new dependencies
- [ ] Changing data models or interfaces
- [ ] Identifying new constraints or limitations

### OpenSpec update checklist

- [ ] Update relevant .md files
- [ ] Add new proposals to `proposals/` if needed
- [ ] Update this INDEX.md if adding new files
- [ ] Cross-reference related documentation
- [ ] Clear approval from team lead

## 🔍 Search Tips

### Find mapping logic
Search for: "Patient →", "Encounter →", "Condition →" in `mapping-architecture.md`

### Find reference tables
Search for: "ref_", "CSV", "lookup" in `mapping-architecture.md`

### Find implementation phases
Search for: "Phase", "TODO", "implement" in `proposals/`

### Find response codes
Search for: "response_code", "API response" in `README.md`

## 📞 Getting Help

### Technical questions
- Review [mapping-architecture.md](#architecture-components) first
- Check [proposals/](#implementation-phases) for implementation patterns
- Ask in team channel with specific section references

### Domain questions
- Review [project.md](#domain-context) for ONEISS and FHIR context
- Check [mapping-architecture.md](#challenges) for known issues
- Ask product owner for PH-specific requirements

### API questions
- See [project.md#external-dependencies](#external-dependencies)
- ONEISS: SOAP API with pushInjuryData method
- FHIR: HAPI FHIR R4 server, no authentication

## 🚨 Important Reminders

### Before coding
- [ ] Read relevant OpenSpec docs
- [ ] Check for existing proposals
- [ ] Update docs if architecture changes

### Before deploying
- [ ] Reference tables in place
- [ ] Environment variables configured
- [ ] Tests passing
- [ ] Documentation updated

### Key constraints
- ⚠️ 11 required fields must be present
- ⚠️ Reference tables must be loaded before mapping
- ⚠️ ONEISS test server is Cloudflare-protected
- ⚠️ No real-time validation (response codes only)

## 🗺️ Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    FHIR Server (cdr.fhirlab.net)            │
│  Resources: Patient, Encounter, Condition, Observation...   │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│  FHIR Client                                                │
│  - Fetch resources                                          │
│  - Handle pagination                                        │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│  Reference Table Service                                    │
│  - Load CSV files                                           │
│  - Cache in memory                                          │
│  - Provide lookups                                          │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│  Mapper Layer                                               │
│  - Patient Mapper                                           │
│  - Encounter Mapper                                         │
│  - Condition Mapper                                         │
│  - Observation Mapper                                       │
│  - Location Mapper                                          │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│  Orchestrator                                               │
│  - Coordinate workflow                                      │
│  - Validate parameters                                      │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│  XML Generator                                              │
│  - Build SOAP envelope                                      │
│  - Format pushInjuryData parameters                         │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│  SOAP Client                                                │
│  - Submit to ONEISS API                                     │
│  - Handle Cloudflare                                        │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│  ONEISS API (uhmistrn.doh.gov.ph)                           │
│  - pushInjuryData method                                    │
│  - Response codes: 100, 101, 104                            │
└─────────────────────────────────────────────────────────────┘
```

## 📊 Project Statistics

- **Total ONEISS fields**: 148
- **Required fields**: 11
- **Reference tables**: 17+
- **FHIR resources to map**: 6 (Patient, Encounter, Condition, Observation, Location, Practitioner)
- **Estimated LOC**: 3,000-5,000
- **Test coverage target**: 80%+

## 🎯 Current Status

**Phase**: Planning & Documentation

**Completed**:
- ✅ Project context documented
- ✅ Technical architecture defined
- ✅ Implementation proposal created
- ✅ Quick reference guide available

**In Progress**:
- 📋 Implementation (pending approval)
- 📋 Reference tables (awaiting CSV files)

**Next Steps**:
- Review and approve OpenSpec proposal
- Begin Phase 1: Infrastructure implementation
- Obtain reference table CSV files

## 📝 Document Updates

Last updated: 2025-11-12

For latest changes, check git history:
```bash
git log --oneline openspec/
```
