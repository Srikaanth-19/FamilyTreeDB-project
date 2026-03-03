const baseUrl = "http://localhost:8080/api/members";



function addMember() {

    const member = {
        name: document.getElementById("name").value,
        gender: document.getElementById("gender").value,
        fatherId: document.getElementById("fatherId").value || null,
        motherId: document.getElementById("motherId").value || null,
        spouseId: document.getElementById("spouseId") 
                  ? document.getElementById("spouseId").value 
                  : null
    };

    fetch("/api/members", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(member)
    })
    .then(response => response.json())
    .then(data => {
        alert("Member Added Successfully");
        location.reload();
    })
    .catch(error => console.error("Error:", error));
}

function loadMembers() {
    fetch(baseUrl)
        .then(res => res.json())
        .then(data => {
            const table = document.getElementById("memberTable");
            table.innerHTML = "";

            data.forEach(member => {
                table.innerHTML += `
                    <tr>
                        <td>${member.id}</td>
                        <td>${member.name}</td>
                        <td>${member.gender}</td>
                        <td>
                            <button class="delete-btn" onclick="deleteMember(${member.id})">Delete</button>
                        </td>
                    </tr>
                `;
            });

            renderTree(data);
        });
}

function addMember() {
    const member = {
        name: document.getElementById("name").value,
        gender: document.getElementById("gender").value,
        fatherId: document.getElementById("fatherId").value || null,
        motherId: document.getElementById("motherId").value || null,
        spouseId: null
    };

    fetch(baseUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(member)
    }).then(() => loadMembers());
}

function loadMembersForMarriage() {

    fetch("/api/members")
        .then(response => response.json())
        .then(data => {

            const select1 = document.getElementById("member1");
            const select2 = document.getElementById("member2");

            select1.innerHTML = "";
            select2.innerHTML = "";

            // Only unmarried members
            const unmarried = data.filter(m => m.spouseId == null);

            unmarried.forEach(member => {

                const option1 = document.createElement("option");
                option1.value = member.id;
                option1.dataset.gender = member.gender;
                option1.text =
                    member.name + " (" + member.gender + ") - ID: " + member.id;

                const option2 = option1.cloneNode(true);

                select1.appendChild(option1);
                select2.appendChild(option2);
            });
        });
}

function linkSpouse() {

    const select1 = document.getElementById("member1");
    const select2 = document.getElementById("member2");

    const id1 = select1.value;
    const id2 = select2.value;

    const gender1 = select1.options[select1.selectedIndex].dataset.gender;
    const gender2 = select2.options[select2.selectedIndex].dataset.gender;

    // Same person check
    if (id1 === id2) {
        alert("Cannot marry the same person.");
        return;
    }

    // Same gender check
    if (gender1 === gender2) {
        alert("Marriage allowed only between MALE and FEMALE.");
        return;
    }

    fetch(`/api/members/${id1}/marry/${id2}`, {
        method: "POST"
    })
    .then(response => {
        if (!response.ok) {
            throw new Error("Marriage failed");
        }
        alert("Marriage successful!");
        location.reload();
    })
    .catch(error => {
        console.error(error);
        alert("Error linking spouse.");
    });
}

function deleteMember(id) {
    if(confirm("Are you sure you want to delete this member?")) {
        fetch(`${baseUrl}/${id}`, { method: "DELETE" })
            .then(() => loadMembers());
    }
}



loadMembers();

window.onload = function() {
    loadMembersForMarriage();
};

fetch("/api/members")
    .then(res => res.json())
    .then(data => renderPedigree(data));

function renderPedigree(data) {

    d3.select("#treeContainer").html("");

    const width = 1600;
    const height = 1000;

    const svg = d3.select("#treeContainer")
        .append("svg")
        .attr("width", width)
        .attr("height", height);

    const g = svg.append("g");

    const nodeWidth = 120;
    const nodeHeight = 40;
    const horizontalSpacing = 200;
    const verticalSpacing = 180;

    // --------------------------
    // 1️⃣ Compute Generations
    // --------------------------

    const map = {};
    data.forEach(d => map[d.id] = d);

    function getGeneration(person) {
        let level = 0;
        let current = person;
        while (current.fatherId && map[current.fatherId]) {
            current = map[current.fatherId];
            level++;
        }
        return level;
    }

    data.forEach(d => d.generation = getGeneration(d));

    const generations = d3.group(data, d => d.generation);

    // --------------------------
    // 2️⃣ Layout Positions
    // --------------------------

    generations.forEach((members, gen) => {

        members.forEach((person, index) => {
            person.x = 200 + index * horizontalSpacing;
            person.y = 100 + gen * verticalSpacing;
        });

    });

    // --------------------------
    // 3️⃣ Draw Parent Links
    // --------------------------

    data.forEach(person => {

        if (person.fatherId) drawLink(map[person.fatherId], person);
        if (person.motherId) drawLink(map[person.motherId], person);

    });

    function drawLink(parent, child) {

        g.append("line")
            .attr("x1", parent.x)
            .attr("y1", parent.y)
            .attr("x2", child.x)
            .attr("y2", child.y)
            .attr("stroke", "#666")
            .attr("stroke-width", 2)
            .attr("marker-end", "url(#arrow)");
    }

    // Arrow marker
    svg.append("defs")
        .append("marker")
        .attr("id", "arrow")
        .attr("viewBox", "0 -5 10 10")
        .attr("refX", 20)
        .attr("refY", 0)
        .attr("markerWidth", 6)
        .attr("markerHeight", 6)
        .attr("orient", "auto")
        .append("path")
        .attr("d", "M0,-5L10,0L0,5")
        .attr("fill", "#555");

    // --------------------------
    // 4️⃣ Draw Spouse Links
    // --------------------------

    data.forEach(person => {

        if (person.spouseId && map[person.spouseId]) {

            const spouse = map[person.spouseId];

            if (person.id < spouse.id) {

                g.append("line")
                    .attr("x1", person.x)
                    .attr("y1", person.y)
                    .attr("x2", spouse.x)
                    .attr("y2", spouse.y)
                    .attr("stroke", "#e91e63")
                    .attr("stroke-width", 3);
            }
        }
    });

    // --------------------------
    // 5️⃣ Draw Nodes
    // --------------------------

    const node = g.selectAll(".node")
        .data(data)
        .enter()
        .append("g")
        .attr("class", "node")
        .attr("transform", d => `translate(${d.x - 60}, ${d.y - 20})`)
        .on("click", (_, d) => highlightLineage(d, map));

    node.append("rect")
        .attr("width", nodeWidth)
        .attr("height", nodeHeight)
        .attr("rx", 10)
        .attr("fill", d => d.gender === "MALE" ? "#4da6ff" : "#ff80bf");

    node.append("text")
        .attr("x", nodeWidth / 2)
        .attr("y", 25)
        .attr("text-anchor", "middle")
        .attr("fill", "white")
        .text(d => d.name);

    // --------------------------
    // 6️⃣ Zoom Support
    // --------------------------

    svg.call(d3.zoom()
        .scaleExtent([0.5, 3])
        .on("zoom", (event) => {
            g.attr("transform", event.transform);
        }));
}

function highlightLineage(person, map) {

    d3.selectAll("rect")
        .attr("stroke", null);

    let current = person;

    while (current) {

        d3.selectAll(".node")
            .filter(d => d.id === current.id)
            .select("rect")
            .attr("stroke", "yellow")
            .attr("stroke-width", 4);

        current = map[current.fatherId];
    }
}

function exportPNG() {

    const svg = document.querySelector("svg");
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svg);

    const img = new Image();
    img.src = 'data:image/svg+xml;base64,' + btoa(source);

    img.onload = function () {

        const canvas = document.createElement("canvas");
        canvas.width = svg.clientWidth;
        canvas.height = svg.clientHeight;

        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0);

        const link = document.createElement("a");
        link.download = "family_tree.png";
        link.href = canvas.toDataURL("image/png");
        link.click();
    };
}

function searchPerson() {

    const value = document.getElementById("searchBox").value.toLowerCase();

    d3.selectAll(".node")
        .select("rect")
        .attr("stroke", d =>
            d.name.toLowerCase().includes(value) ? "lime" : null)
        .attr("stroke-width", d =>
            d.name.toLowerCase().includes(value) ? 4 : null);
}

