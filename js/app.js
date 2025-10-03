document.addEventListener('DOMContentLoaded', function() {
    const projectsContainer = document.getElementById('projects-container');
    const techFilters = document.getElementById('tech-filters');
    const apiUrl = 'https://gabistam.github.io/Demo_API/data/projects.json';
    const projectModal = new bootstrap.Modal(document.getElementById('projectModal'));
    const modalContent = document.getElementById('modal-content');
    
    let allProjects = [];
    let allTechnologies = [];
    
    async function fetchData() {
        try {
            const response = await fetch(apiUrl);
            
            if (!response.ok) {
                throw new Error(`Erreur HTTP: ${response.status}`);
            }
            
            const data = await response.json();
            allProjects = data.projects;
            allTechnologies = data.technologies;
            
            renderTechFilters(allTechnologies);
            renderProjects(allProjects);
            
            document.querySelector('.filter-spinner').classList.add('d-none');
        } catch (error) {
            console.error('Erreur lors du chargement des données:', error);
            projectsContainer.innerHTML = `
                <div class="col-12 text-center">
                    <div class="alert alert-danger">
                        <i class="bi bi-exclamation-triangle me-2"></i>
                        Impossible de charger les projets. Veuillez réessayer plus tard.
                    </div>
                </div>
            `;
        }
    }
    
    function renderTechFilters(technologies) {
        const filterButtons = technologies.map(tech => 
            `<button class="btn btn-filter" data-tech="${tech}">${tech}</button>`
        ).join('');
        
        techFilters.innerHTML = `
            <button class="btn btn-filter active" data-tech="all">Tous</button>
            ${filterButtons}
        `;
        
        document.querySelectorAll('.btn-filter').forEach(btn => {
            btn.addEventListener('click', filterProjects);
        });
    }
    
    function renderProjects(projects) {
        projectsContainer.innerHTML = '';
        
        if (projects.length === 0) {
            projectsContainer.innerHTML = `
                <div class="col-12 text-center">
                    <p class="lead">Aucun projet ne correspond à ce filtre.</p>
                </div>
            `;
            return;
        }
        
        projects.forEach(project => {
            const techBadges = project.technologies.map(tech => 
                `<span class="tech-badge">${tech}</span>`
            ).join('');
            
            const projectCard = `
                <div class="col-lg-4 col-md-6">
                    <div class="project-card h-100">
                        <div class="project-img-container">
                            <img src="${project.image}" alt="${project.title}" class="project-img">
                        </div>
                        <div class="project-info">
                            <h3 class="mb-2">${project.title}</h3>
                            <p class="mb-3">Client: ${project.client}</p>
                            <div class="mb-3">
                                ${techBadges}
                            </div>
                            <button class="neon-btn btn" data-project-id="${project.id}">
                                <span class="btn-text">Voir détails</span>
                                <i class="bi bi-arrow-right ms-2"></i>
                            </button>
                        </div>
                    </div>
                </div>
            `;
            
            projectsContainer.innerHTML += projectCard;
        });
        
        document.querySelectorAll('[data-project-id]').forEach(btn => {
            btn.addEventListener('click', showProjectDetails);
        });
        
        const revealItems = document.querySelectorAll('.project-card');
        revealItems.forEach((item, index) => {
            setTimeout(() => {
                item.style.opacity = '0';
                item.style.transform = 'translateY(30px)';
                item.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
                
                setTimeout(() => {
                    item.style.opacity = '1';
                    item.style.transform = 'translateY(0)';
                }, 100 * index);
            }, 0);
        });
    }
    
    function filterProjects(event) {
        const tech = event.target.getAttribute('data-tech');
        
        document.querySelectorAll('.btn-filter').forEach(btn => {
            btn.classList.remove('active');
        });
        
        event.target.classList.add('active');
        
        let filteredProjects;
        
        if (tech === 'all') {
            filteredProjects = allProjects;
        } else {
            filteredProjects = allProjects.filter(project => 
                project.technologies.includes(tech)
            );
        }
        
        renderProjects(filteredProjects);
    }
    
    function showProjectDetails(event) {
        const projectId = parseInt(event.currentTarget.getAttribute('data-project-id'));
        const project = allProjects.find(p => p.id === projectId);
        
        if (!project) return;
        
        const techBadges = project.technologies.map(tech => 
            `<span class="tech-badge">${tech}</span>`
        ).join('');
        
        const featuresList = project.features.map(feature => 
            `<li><i class="bi bi-check-circle-fill text-success me-2"></i>${feature}</li>`
        ).join('');
        
        modalContent.innerHTML = `
            <div class="row g-4">
                <div class="col-md-6">
                    <img src="${project.image}" alt="${project.title}" class="img-fluid rounded mb-4">
                    <h4 class="mb-3">Détails du projet</h4>
                    <ul class="list-unstyled">
                        <li class="mb-2"><strong>Client:</strong> ${project.client}</li>
                        <li class="mb-2"><strong>Catégorie:</strong> ${project.category}</li>
                        <li class="mb-2"><strong>Année:</strong> ${project.year}</li>
                        <li class="mb-2"><strong>Durée:</strong> ${project.duration}</li>
                        <li class="mb-3"><strong>Technologies:</strong></li>
                        <li>${techBadges}</li>
                    </ul>
                </div>
                <div class="col-md-6">
                    <h3 class="mb-3">${project.title}</h3>
                    <p class="mb-4">${project.description}</p>
                    
                    <h4 class="mb-3">Fonctionnalités</h4>
                    <ul class="list-unstyled mb-4">
                        ${featuresList}
                    </ul>
                    
                    <a href="${project.url}" target="_blank" class="neon-btn btn">
                        <span class="btn-text">Visiter le site</span>
                        <i class="bi bi-box-arrow-up-right ms-2"></i>
                    </a>
                </div>
            </div>
        `;
        
        projectModal.show();
    }
    
    fetchData();
});