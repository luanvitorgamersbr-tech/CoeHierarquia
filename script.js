// CONFIGURAÇÃO DO SUPABASE
// ATENÇÃO: Substitua os valores abaixo pelas suas credenciais do Supabase
const SUPABASE_URL = 'https://ywfsxyofkclptgbepqtt.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_kTa6u5QHBIM_e0G7RkCNgg_0R3sj-4-';

const db = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const RANKS = [
    "SD 2º CL PM",
    "SD 1º CL PM",
    "CB PM",
    "3º SGT PM",
    "2º SGT PM",
    "1º SGT PM",
    "SUBTEN PM",
    "ASP OF PM",
    "2º TEN PM",
    "1º TEN PM",
    "CAP PM",
    "MAJ PM",
    "TEN CEL PM",
    "CEL PM"
];

const CATEGORIES = [
    { name: "Oficiais Superiores", ranks: ["CEL PM", "TEN CEL PM"] },
    { name: "Oficiais Intermediários", ranks: ["MAJ PM", "CAP PM", "1º TEN PM", "2º TEN PM", "ASP OF PM"] },
    { name: "Praças Graduados", ranks: ["SUBTEN PM", "1º SGT PM", "2º SGT PM", "3º SGT PM", "CB PM"] },
    { name: "Estágio Probatório", ranks: ["SD 1º CL PM", "SD 2º CL PM"] }
];

const RANK_IMAGES = {
    "CEL PM": "assets/ranks/cel.png",
    "TEN CEL PM": "assets/ranks/tencel.png",
    "MAJ PM": "assets/ranks/maj.png",
    "CAP PM": "assets/ranks/cap.png",
    "1º TEN PM": "assets/ranks/1ten.png",
    "2º TEN PM": "assets/ranks/2ten.png",
    "ASP OF PM": "assets/ranks/asp.png",
    "SUBTEN PM": "assets/ranks/subten.png",
    "1º SGT PM": "assets/ranks/1sgt.png",
    "2º SGT PM": "assets/ranks/2sgt.png",
    "3º SGT PM": "assets/ranks/3sgt.png",
    "CB PM": "assets/ranks/cb.png",
    "SD 1º CL PM": "assets/ranks/sd.png",
    "SD 2º CL PM": "assets/ranks/sd.png"
};

let militarList = [];
let isAdmin = sessionStorage.getItem('bpchq_isAdmin') === 'true';

document.addEventListener("DOMContentLoaded", () => {
    populateRanks();
    updateUI();
    fetchMilitares();

    document.getElementById("militarForm").addEventListener("submit", handleFormSubmit);
});

async function fetchMilitares() {
    const { data, error } = await db
        .from('militares')
        .select('*');

    if (error) {
        console.error("Erro ao buscar dados do Supabase:", error);
        alert("Erro ao carregar os dados. Verifique o console.");
        return;
    }

    militarList = data || [];
    renderTable();
}

function populateRanks() {
    const select = document.getElementById("patente");
    select.innerHTML = "";
    const reversed = [...RANKS].reverse();
    reversed.forEach(r => {
        const opt = document.createElement("option");
        opt.value = r;
        opt.textContent = r;
        select.appendChild(opt);
    });
}

function toggleAdmin() {
    if (isAdmin) {
        isAdmin = false;
        sessionStorage.setItem('bpchq_isAdmin', 'false');
        updateUI();
        renderTable();
    } else {
        const pwd = prompt("Digite a senha administrativa:");
        if (pwd === "847997") {
            isAdmin = true;
            sessionStorage.setItem('bpchq_isAdmin', 'true');
            updateUI();
            renderTable();
        } else if (pwd !== null) {
            alert("Senha incorreta! Acesso negado.");
        }
    }
}

function updateUI() {
    const adminPanel = document.getElementById("adminPanel");
    const adminBtn = document.getElementById("adminBtn");
    const adminHeaders = document.querySelectorAll(".admin-only");

    if (isAdmin) {
        adminPanel.classList.remove("hidden");
        adminBtn.textContent = "Sair da Área Administrativa";
        adminBtn.style.color = "#ff4444";
        adminBtn.style.borderColor = "#ff4444";

        adminHeaders.forEach(th => th.classList.remove("hidden"));
    } else {
        adminPanel.classList.add("hidden");
        adminBtn.textContent = "Área Administrativa";
        adminBtn.style.color = "var(--gold)";
        adminBtn.style.borderColor = "var(--gold)";

        adminHeaders.forEach(th => th.classList.add("hidden"));
    }
}

function getCategoryName(rankName) {
    for (let cat of CATEGORIES) {
        if (cat.ranks.includes(rankName)) {
            return cat.name;
        }
    }
    return "Outros";
}

async function handleFormSubmit(e) {
    e.preventDefault();
    const idField = document.getElementById("editId").value;
    const nome = document.getElementById("nome").value.trim().toUpperCase();
    const rf = document.getElementById("rf").value.trim().toUpperCase();
    const patente = document.getElementById("patente").value;
    const status = document.getElementById("status").value;
    const categoria = getCategoryName(patente);

    const militarData = { nome, rf, patente, status, categoria };

    if (idField) {
        const { error } = await db
            .from('militares')
            .update(militarData)
            .eq('id', idField);

        if (error) {
            console.error(error);
            alert("Erro ao atualizar militar.");
            return;
        }
    } else {
        const { error } = await db
            .from('militares')
            .insert([militarData]);

        if (error) {
            console.error(error);
            alert("Erro ao adicionar militar.");
            return;
        }
    }

    await fetchMilitares();
    e.target.reset();
    document.getElementById("editId").value = "";
    document.getElementById("submitBtn").textContent = "Salvar Registro";
    document.getElementById("cancelBtn").classList.add("hidden");
}

function editMilitar(id) {
    const militar = militarList.find(m => m.id == id);
    if (!militar) return;

    document.getElementById("editId").value = militar.id;
    document.getElementById("nome").value = militar.nome;
    document.getElementById("rf").value = militar.rf || "";
    document.getElementById("patente").value = militar.patente;
    document.getElementById("status").value = militar.status;

    document.getElementById("submitBtn").textContent = "Atualizar Registro";
    document.getElementById("cancelBtn").classList.remove("hidden");

    document.getElementById("adminPanel").scrollIntoView({ behavior: 'smooth' });
}

function cancelEdit() {
    document.getElementById("militarForm").reset();
    document.getElementById("editId").value = "";
    document.getElementById("submitBtn").textContent = "Salvar Registro";
    document.getElementById("cancelBtn").classList.add("hidden");
}

async function deleteMilitar(id) {
    if (confirm("ATENÇÃO: Tem certeza que deseja remover este militar permanentemente do sistema?")) {
        const { error } = await db
            .from('militares')
            .delete()
            .eq('id', id);

        if (error) {
            console.error(error);
            alert("Erro ao deletar.");
            return;
        }
        await fetchMilitares();
    }
}

function getRankIndex(rankName) {
    return RANKS.indexOf(rankName);
}

async function promoverMilitar(id) {
    const militar = militarList.find(m => m.id == id);
    if (!militar) return;

    const currentIndex = getRankIndex(militar.patente);
    if (currentIndex < RANKS.length - 1) {
        const novaPatente = RANKS[currentIndex + 1];
        const novaCategoria = getCategoryName(novaPatente);

        const { error } = await db
            .from('militares')
            .update({ patente: novaPatente, categoria: novaCategoria })
            .eq('id', id);

        if (!error) await fetchMilitares();
    } else {
        alert("O militar já atingiu a patente máxima (CEL PM).");
    }
}

async function rebaixarMilitar(id) {
    const militar = militarList.find(m => m.id == id);
    if (!militar) return;

    const currentIndex = getRankIndex(militar.patente);
    if (currentIndex > 0) {
        const novaPatente = RANKS[currentIndex - 1];
        const novaCategoria = getCategoryName(novaPatente);

        const { error } = await db
            .from('militares')
            .update({ patente: novaPatente, categoria: novaCategoria })
            .eq('id', id);

        if (!error) await fetchMilitares();
    } else {
        alert("O militar já está na patente mínima (SD 2º CL PM).");
    }
}

function renderTable() {
    const tbody = document.getElementById("tableBody");
    tbody.innerHTML = "";

    const sortedList = [...militarList].sort((a, b) => {
        const rankA = getRankIndex(a.patente);
        const rankB = getRankIndex(b.patente);
        if (rankA !== rankB) return rankB - rankA;
        return a.nome.localeCompare(b.nome);
    });

    let hasAnyRecords = false;

    CATEGORIES.forEach(cat => {
        const militaresInCat = sortedList.filter(m => m.categoria === cat.name);

        if (militaresInCat.length > 0) {
            hasAnyRecords = true;

            const sepRow = document.createElement("tr");
            const sepClass = cat.name === "Estágio Probatório" ? "separator-estagio" : "separator-default";
            sepRow.className = sepClass;

            const sepCell = document.createElement("td");
            sepCell.colSpan = isAdmin ? 5 : 4;
            sepCell.textContent = cat.name;
            sepRow.appendChild(sepCell);
            tbody.appendChild(sepRow);

            militaresInCat.forEach(m => {
                const tr = document.createElement("tr");

                let statusClass = "status-ativo";
                if (m.status === "Inativo") statusClass = "status-inativo";
                if (m.status === "Expulso") statusClass = "status-expulso";
                if (m.status === "Suspenso") statusClass = "status-suspenso";

                let html = `
                    <td style="font-weight: 600;">${m.nome}</td>
                    <td>${m.rf || '-'}</td>
                    <td>
                        <div class="rank-display">
                            <img src="${RANK_IMAGES[m.patente]}" alt="${m.patente}" class="rank-img" onerror="this.style.display='none'">
                            <span>${m.patente}</span>
                        </div>
                    </td>
                    <td class="${statusClass}">${m.status.toUpperCase()}</td>
                `;

                if (isAdmin) {
                    html += `
                        <td>
                            <button class="action-btn btn-promote" onclick="promoverMilitar('${m.id}')" title="Promover Militar">Promover</button>
                            <button class="action-btn btn-demote" onclick="rebaixarMilitar('${m.id}')" title="Rebaixar Militar">Rebaixar</button>
                            <button class="action-btn btn-edit" onclick="editMilitar('${m.id}')" title="Editar Dados">Editar</button>
                            <button class="action-btn btn-delete" onclick="deleteMilitar('${m.id}')" title="Remover do Sistema">Remover</button>
                        </td>
                    `;
                }

                tr.innerHTML = html;
                tbody.appendChild(tr);
            });
        }
    });

    if (!hasAnyRecords) {
        const tr = document.createElement("tr");
        const td = document.createElement("td");
        td.colSpan = isAdmin ? 5 : 4;
        td.textContent = "Nenhum militar cadastrado no sistema no momento.";
        td.style.padding = "40px 20px";
        td.style.color = "#888";
        td.style.fontStyle = "italic";
        tr.appendChild(td);
        tbody.appendChild(tr);
    }
}
