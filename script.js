// 주문 데이터 저장
let orders = JSON.parse(localStorage.getItem('coffeeOrders')) || [];

// 페이지 로드 시 주문 목록 표시
document.addEventListener('DOMContentLoaded', () => {
    renderOrders();
});

// 주문 폼 제출
document.getElementById('orderForm').addEventListener('submit', (e) => {
    e.preventDefault();

    const name = document.getElementById('name').value;
    const coffee = document.getElementById('coffee').value;
    const size = document.querySelector('input[name="size"]:checked').value;
    const temperature = document.querySelector('input[name="temperature"]:checked').value;
    const note = document.getElementById('note').value;

    // 선택된 옵션들
    const selectedOptions = Array.from(document.querySelectorAll('input[name="options"]:checked'))
        .map(cb => cb.value);

    // 새 주문 객체
    const order = {
        id: Date.now(),
        name,
        coffee,
        size,
        temperature,
        options: selectedOptions,
        note,
        timestamp: new Date().toISOString(),
        completed: false
    };

    // 주문 추가
    orders.unshift(order);
    saveOrders();
    renderOrders();

    // 폼 초기화
    e.target.reset();

    // 애니메이션 효과
    showNotification('주문이 접수되었습니다! ☕');
});

// 완료된 주문 삭제 버튼
document.getElementById('clearCompleted').addEventListener('click', () => {
    const completedCount = orders.filter(o => o.completed).length;

    if (completedCount === 0) {
        showNotification('완료된 주문이 없습니다.');
        return;
    }

    if (confirm(`완료된 주문 ${completedCount}개를 삭제하시겠습니까?`)) {
        orders = orders.filter(o => !o.completed);
        saveOrders();
        renderOrders();
        showNotification('완료된 주문이 삭제되었습니다.');
    }
});

// 주문 목록 렌더링
function renderOrders() {
    const ordersList = document.getElementById('ordersList');
    const emptyState = document.getElementById('emptyState');

    if (orders.length === 0) {
        ordersList.innerHTML = '';
        emptyState.style.display = 'block';
        return;
    }

    emptyState.style.display = 'none';

    ordersList.innerHTML = orders.map(order => {
        const time = new Date(order.timestamp).toLocaleTimeString('ko-KR', {
            hour: '2-digit',
            minute: '2-digit'
        });

        const optionsText = order.options.length > 0
            ? order.options.join(', ')
            : '없음';

        return `
            <div class="order-item ${order.completed ? 'completed' : ''}">
                <div class="order-header">
                    <span class="order-name">${order.name}</span>
                    <span class="order-time">${time}</span>
                </div>
                <div class="order-coffee">
                    ☕ ${order.coffee} (${order.size}, ${order.temperature})
                </div>
                <div class="order-details">
                    옵션: ${optionsText}
                </div>
                ${order.note ? `<div class="order-note">📝 ${order.note}</div>` : ''}
                <span class="status-badge ${order.completed ? 'status-completed' : 'status-pending'}">
                    ${order.completed ? '완료' : '대기중'}
                </span>
                <div class="order-actions">
                    ${!order.completed ? `
                        <button class="btn-complete" onclick="completeOrder(${order.id})">
                            완료
                        </button>
                    ` : ''}
                    <button class="btn-delete" onclick="deleteOrder(${order.id})">
                        삭제
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

// 주문 완료 처리
function completeOrder(id) {
    const order = orders.find(o => o.id === id);
    if (order) {
        order.completed = true;
        saveOrders();
        renderOrders();
        showNotification('주문이 완료되었습니다! ✅');
    }
}

// 주문 삭제
function deleteOrder(id) {
    if (confirm('이 주문을 삭제하시겠습니까?')) {
        orders = orders.filter(o => o.id !== id);
        saveOrders();
        renderOrders();
        showNotification('주문이 삭제되었습니다.');
    }
}

// 로컬 스토리지에 저장
function saveOrders() {
    localStorage.setItem('coffeeOrders', JSON.stringify(orders));
}

// 알림 표시
function showNotification(message) {
    const notification = document.createElement('div');
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #323232;
        color: white;
        padding: 16px 24px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        z-index: 1000;
        animation: slideInRight 0.3s ease;
    `;

    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 2500);
}

// 애니메이션 CSS 추가
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }

    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);
