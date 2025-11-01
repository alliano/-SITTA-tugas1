document.addEventListener("DOMContentLoaded", function () {
  // login logic
  const loginForm = document.getElementById("loginForm");
  if (loginForm) {
    loginForm.addEventListener("submit", function (event) {
      event.preventDefault();

      const email = document.getElementById("email").value;
      const password = document.getElementById("password").value;

      const userFound = dataPengguna.find((user) => user.email === email && user.password === password);

      if (userFound) {
        sessionStorage.setItem("loggedInUser", JSON.stringify(userFound));
        window.location.href = "dashboard.html";
      } else {
        showModal("alertModal");
      }
    });
  }

  // Dasboard logic
  const greetingElement = document.getElementById("greeting");
  if (greetingElement) {
    const hour = new Date().getHours();
    let greeting = "Selamat ";
    if (hour < 10) {
      greeting += "Pagi";
    } else if (hour < 15) {
      greeting += "Siang";
    } else {
      greeting += "Sore";
    }

    const userData = JSON.parse(sessionStorage.getItem("loggedInUser"));
    if (userData) {
      greetingElement.textContent = `${greeting}, ${userData.nama} dari ${userData.lokasi}`;
    } else {
      greetingElement.textContent = greeting;
    }
  }

  // special logic for dashboard
  const dashboardWidgets = document.getElementById("dashboard-widgets");
  const chartCanvas = document.getElementById("stokChart");
  const activityTableBody = document.querySelector("#activityTable tbody");

  if (dashboardWidgets) {
    const totalStok = dataBahanAjar.reduce((sum, item) => sum + item.stok, 0);
    const totalPengiriman = Object.keys(dataTracking).length;
    const pengirimanDalamPerjalanan = Object.values(dataTracking).filter((p) => p.status === "Dalam Perjalanan").length;
    const pengirimanSelesai = Object.values(dataTracking).filter((p) => p.status === "Selesai").length;

    // 2. Tampilkan widget
    dashboardWidgets.innerHTML = `
            <div class="widget stok">
                <div class="widget-icon"><i class="fas fa-book"></i></div>
                <div class="widget-content">
                    <h3>${totalStok}</h3>
                    <p>Total Stok Bahan Ajar</p>
                </div>
            </div>
            <div class="widget dikirim">
                <div class="widget-icon"><i class="fas fa-truck"></i></div>
                <div class="widget-content">
                    <h3>${totalPengiriman}</h3>
                    <p>Total Pengiriman</p>
                </div>
            </div>
            <div class="widget perjalanan">
                <div class="widget-icon"><i class="fas fa-shipping-fast"></i></div>
                <div class="widget-content">
                    <h3>${pengirimanDalamPerjalanan}</h3>
                    <p>Sedang Dalam Perjalanan</p>
                </div>
            </div>
            <div class="widget selesai">
                <div class="widget-icon"><i class="fas fa-check-circle"></i></div>
                <div class="widget-content">
                    <h3>${pengirimanSelesai}</h3>
                    <p>Pengiriman Selesai</p>
                </div>
            </div>
        `;
  }

  if (chartCanvas) {
    const stokPerLokasi = {};
    dataBahanAjar.forEach((item) => {
      if (stokPerLokasi[item.kodeLokasi]) {
        stokPerLokasi[item.kodeLokasi] += item.stok;
      } else {
        stokPerLokasi[item.kodeLokasi] = item.stok;
      }
    });

    const ctx = chartCanvas.getContext("2d");
    new Chart(ctx, {
      type: "bar",
      data: {
        labels: Object.keys(stokPerLokasi),
        datasets: [
          {
            label: "Jumlah Stok",
            data: Object.values(stokPerLokasi),
            backgroundColor: "rgba(74, 144, 226, 0.6)",
            borderColor: "rgba(74, 144, 226, 1)",
            borderWidth: 1,
          },
        ],
      },
      options: {
        responsive: true,
        scales: {
          y: {
            beginAtZero: true,
          },
        },
        plugins: {
          legend: {
            display: false,
          },
          title: {
            display: true,
            text: "Distribusi Stok Bahan Ajar per Lokasi",
          },
        },
      },
    });
  }

  if (activityTableBody) {
    activityTableBody.innerHTML = "";
    const sortedTracking = Object.values(dataTracking).sort((a, b) => new Date(b.tanggalKirim) - new Date(a.tanggalKirim));
    sortedTracking.slice(0, 5).forEach((pengiriman) => {
      const statusClass = pengiriman.status.toLowerCase().replace(" ", "");
      const row = `
                <tr>
                    <td>${pengiriman.nomorDO}</td>
                    <td>${pengiriman.nama}</td>
                    <td>${pengiriman.ekspedisi}</td>
                    <td><span class="status-badge ${statusClass}">${pengiriman.status}</span></td>
                </tr>
            `;
      activityTableBody.innerHTML += row;
    });
  }

  const trackingForm = document.getElementById("trackingForm");
  const quickTrackItems = document.querySelectorAll(".quick-track-item");

  if (trackingForm) {
    function performSearch(nomorDO) {
      const resultDiv = document.getElementById("trackingResult");
      const pengiriman = dataTracking[nomorDO];

      if (pengiriman) {
        let statusStep = 0;
        if (pengiriman.status === "Dikirim") statusStep = 1;
        else if (pengiriman.status === "Dalam Perjalanan") statusStep = 2;
        else if (pengiriman.status === "Selesai") statusStep = 3;
        let progressHTML = `
                    <div class="progress-container">
                        <div class="progress-step ${statusStep >= 1 ? "completed" : ""} ${statusStep === 1 ? "active" : ""}"><i class="fas fa-box"></i></div>
                        <div class="progress-step ${statusStep >= 2 ? "completed" : ""} ${statusStep === 2 ? "active" : ""}"><i class="fas fa-truck"></i></div>
                        <div class="progress-step ${statusStep >= 3 ? "completed" : ""} ${statusStep === 3 ? "active" : ""}"><i class="fas fa-check-circle"></i></div>
                    </div>
                `;
        let detailInfoHTML = `
                    <h3>Detail Pengiriman</h3>
                    <ul class="detail-info-list">
                        <li>
                            <div class="detail-icon"><i class="fas fa-user"></i></div>
                            <div class="detail-text">
                                <strong>Nama Penerima</strong>
                                <span>${pengiriman.nama}</span>
                            </div>
                        </li>
                        <li>
                            <div class="detail-icon"><i class="fas fa-shipping-fast"></i></div>
                            <div class="detail-text">
                                <strong>Ekspedisi</strong>
                                <span>${pengiriman.ekspedisi}</span>
                            </div>
                        </li>
                        <li>
                            <div class="detail-icon"><i class="fas fa-calendar-alt"></i></div>
                            <div class="detail-text">
                                <strong>Tanggal Kirim</strong>
                                <span>${pengiriman.tanggalKirim}</span>
                            </div>
                        </li>
                        <li>
                            <div class="detail-icon"><i class="fas fa-money-bill-wave"></i></div>
                            <div class="detail-text">
                                <strong>Total Pembayaran</strong>
                                <span>${pengiriman.total}</span>
                            </div>
                        </li>
                    </ul>
                `;
        let timelineHTML = '<h3>Riwayat Perjalanan</h3><ul class="timeline">';
        pengiriman.perjalanan.forEach((item) => {
          timelineHTML += `<li><strong>${item.waktu}</strong> ${item.keterangan}</li>`;
        });
        timelineHTML += "</ul>";

        resultDiv.innerHTML = `
                    <div class="tracking-result-card">
                        <div class="result-main-info">
                            <div class="card">
                                <h2>Nomor DO: ${pengiriman.nomorDO}</h2>
                                ${progressHTML}
                                ${detailInfoHTML}
                            </div>
                        </div>
                        <div class="result-timeline">
                            <div class="card">
                                ${timelineHTML}
                            </div>
                        </div>
                    </div>
                `;
      } else {
        resultDiv.innerHTML = `
                    <div class="card">
                        <p style="color: red; text-align: center; font-size: 18px;">Nomor Delivery Order tidak ditemukan. Silakan periksa kembali nomor Anda.</p>
                    </div>
                `;
      }
    }

    trackingForm.addEventListener("submit", function (event) {
      event.preventDefault();
      const nomorDO = document.getElementById("nomorDO").value;
      performSearch(nomorDO);
    });

    if (quickTrackItems.length > 0) {
      quickTrackItems.forEach((item) => {
        item.addEventListener("click", function () {
          const nomorDO = this.textContent.trim();
          document.getElementById("nomorDO").value = nomorDO;
          performSearch(nomorDO);
        });
      });
    }
  }

  const stokTableBody = document.querySelector("#stokTable tbody");
  if (stokTableBody) {
    function displayStok() {
      stokTableBody.innerHTML = "";
      dataBahanAjar.forEach((item) => {
        const row = `
                    <tr>
                        <td>${item.kodeLokasi}</td>
                        <td>${item.kodeBarang}</td>
                        <td>${item.namaBarang}</td>
                        <td>${item.jenisBarang}</td>
                        <td>${item.edisi}</td>
                        <td>${item.stok}</td>
                        <td><img src="${item.cover}" alt="${item.namaBarang}"></td>
                    </tr>
                `;
        stokTableBody.innerHTML += row;
      });
    }

    displayStok();

    const tambahStokForm = document.getElementById("tambahStokForm");
    if (tambahStokForm) {
      tambahStokForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const newItem = {
          kodeLokasi: document.getElementById("kodeLokasi").value,
          kodeBarang: document.getElementById("kodeBarang").value,
          namaBarang: document.getElementById("namaBarang").value,
          jenisBarang: document.getElementById("jenisBarang").value,
          edisi: document.getElementById("edisi").value,
          stok: parseInt(document.getElementById("stok").value),
          cover: document.getElementById("cover").value,
        };

        dataBahanAjar.push(newItem);
        displayStok();
        tambahStokForm.reset();
      });
    }
  }

  window.openModal = function (modalId) {
    document.getElementById(modalId).style.display = "block";
  };

  window.closeModal = function (modalId) {
    document.getElementById(modalId).style.display = "none";
  };

  const closeButtons = document.querySelectorAll(".close");
  closeButtons.forEach((button) => {
    button.onclick = function () {
      const modal = button.closest(".modal");
      if (modal) {
        modal.style.display = "none";
      }
    };
  });

  window.onclick = function (event) {
    if (event.target.classList.contains("modal")) {
      event.target.style.display = "none";
    }
  };
});

function logout() {
  sessionStorage.removeItem("loggedInUser");
  window.location.href = "login.html";
}
