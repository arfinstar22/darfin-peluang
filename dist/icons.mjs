const icons={
 map:'<path d="m2 6 7-3 6 3 7-3v15l-7 3-6-3-7 3zM9 3v15M15 6v15"/>',
 compare:'<rect x="2" y="4" width="8" height="16" rx="2"/><rect x="14" y="4" width="8" height="16" rx="2"/>',
 list:'<path d="M10 6h11m-11 6h11m-11 6h11M2 5l2 2 3-4m-5 8 2 2 3-4m-5 8 2 2 3-4"/>',
 compass:'<circle cx="12" cy="12" r="9.5"/><path d="m16 8-2.6 5.4L8 16l2.6-5.4z"/>',
 bookmark:'<path d="M5 21V5q0-2 2-2h10q2 0 2 2v16l-7-5z"/>',
 folder:'<path d="M2 18V6q0-2 2-2h5l3 3h8q2 0 2 2v9q0 2-2 2H4q-2 0-2-2zM3 10h18"/>',
 user:'<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a8 6 0 0 1 16 0v2"/>',
 moon:'<path d="M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10z"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
 search:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
 pin:'<path d="M20 10q0 5-8 12Q4 15 4 10a8 8 0 1 1 16 0z"/><circle cx="12" cy="10" r="2.6"/>',
 sort:'<path d="M7 3v18m-4-14 4-4 4 4M17 3v18m-4-4 4 4 4-4"/>',
 filter:'<path d="M3 7h4m4 0h10M3 17h10m4 0h4"/><circle cx="9" cy="7" r="2"/><circle cx="15" cy="17" r="2"/>',
 Semua:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
 Beasiswa:'<path d="m1 9 11-5 11 5-11 5zM5 11v6q7 6 14 0v-6M22 10v6"/>',
 Lowongan:'<rect x="2" y="7" width="20" height="14" rx="3"/><path d="M8 7V4q0-1 1-1h6q1 0 1 1v3M2 12q10 4 20 0M12 13v3"/>',
 Magang:'<rect x="4" y="4" width="16" height="17" rx="2"/><path d="M9 2h6v4H9zm0 10 2 2 4-4m-6 7h6"/>',
 Pelatihan:'<path d="M2 5q6-2 10 1 4-3 10-1v15q-6-2-10 1-4-3-10-1zM12 6v15"/>',
 Kompetisi:'<path d="M6 3h12v6a6 6 0 0 1-12 0zM6 5H2q0 7 5 7M18 5h4q0 7-5 7M12 15v6m-5 0h10"/>',
 Relawan:'<path d="M12 21 3 12C-2 5 6-1 12 6c6-7 14-1 9 6z"/>',
 ASN:'<path d="m2 8 10-6 10 6zM3 21h18M6 11v7m6-7v7m6-7v7"/>',
 UMKM:'<path d="M3 11v10h18V11M5 3h14l3 7q-2 5-7 1-3 4-6 0-5 4-7-1zM9 21v-6h6v6"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m-13 5h3"/>',
 close:'<path d="m6 6 12 12M6 18 18 6"/>',
 check:'<path d="m4 12 5 5 11-11"/>'
}
export function icon(name){
 return '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+icons[name]+'</svg>'
}
