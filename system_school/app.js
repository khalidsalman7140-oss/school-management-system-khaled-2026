function showSection(sectionId) {
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });
    
    const section = document.getElementById(sectionId);
    if (section) {
        section.classList.add('active');
    }
}

window.addEventListener('load', () => {
    showSection('dashboard');
    console.log('✅ تطبيق نظام إدارة المدرسة الذكي جاهز');
});