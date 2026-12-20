export function positionContextMenu(menu, x, y) {
    const inset = 8;
    const viewport = window.visualViewport;
    const viewportLeft = Number(viewport?.offsetLeft) || 0;
    const viewportTop = Number(viewport?.offsetTop) || 0;
    const viewportWidth = Number(viewport?.width) || document.documentElement.clientWidth || window.innerWidth;
    const viewportHeight = Number(viewport?.height) || document.documentElement.clientHeight || window.innerHeight;
    menu.style.position = 'fixed';
    menu.style.zIndex = '15000';
    menu.style.maxWidth = `${Math.max(1, viewportWidth - inset * 2)}px`;
    menu.style.maxHeight = `${Math.max(1, viewportHeight - inset * 2)}px`;
    menu.style.overflowY = 'auto';
    menu.style.display = 'block';
    menu.scrollTop = 0;
    const {width, height} = menu.getBoundingClientRect();
    const left = Math.max(viewportLeft + inset, Math.min(x, viewportLeft + viewportWidth - width - inset));
    const top = Math.max(viewportTop + inset, Math.min(y, viewportTop + viewportHeight - height - inset));
    menu.style.left = `${left}px`;
    menu.style.top = `${top}px`;
}
