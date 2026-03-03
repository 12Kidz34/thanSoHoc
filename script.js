// ==================== Configuration ====================
const defaultConfig = {
  app_title: 'La Bàn Sự Nghiệp Thần Số Học Premium',
  cta_text: 'Khám phá lộ trình tương lai của bạn',
  company_name: 'HTO Group',
  primary_color: '#d4af37',
  secondary_color: '#0c2340',
  text_color: '#ffffff',
  accent_color: '#f4d03f',
  surface_color: 'rgba(255, 255, 255, 0.08)'
};

let config = { ...defaultConfig };
let currentUserData = null;
let radarChart = null;
let allRecords = [];

// ==================== Date Input Formatting ====================
const birthDateInput = document.getElementById('birthDate');
if (birthDateInput) {
  birthDateInput.addEventListener('input', function(e) {
    const value = e.target.value.replace(/\D/g, '').slice(0, 8);
    let formatted = value;

    if (value.length > 4) {
      formatted = `${value.slice(0, 2)}/${value.slice(2, 4)}/${value.slice(4)}`;
    } else if (value.length > 2) {
      formatted = `${value.slice(0, 2)}/${value.slice(2)}`;
    }

    e.target.value = formatted;
  });
}

// ==================== Form Validation & Progress Tracking ====================
class FormValidator {
  constructor() {
    this.form = document.getElementById('survey-form');
    this.progressBar = document.getElementById('progress-bar');
    this.progressSteps = document.querySelectorAll('.progress-step');
    this.currentStage = 1;
    this.totalStages = 3;
    this.btnNext = document.getElementById('btn-next');
    this.btnPrev = document.getElementById('btn-prev');
    this.btnSubmit = document.getElementById('submit-btn');
    this.stageCompletion = { 1: false, 2: false, 3: false };
    this.init();
  }

  init() {
    if (!this.form) return;
    
    // Add real-time validation
    this.form.addEventListener('change', () => this.validateForm());
    this.form.addEventListener('input', (e) => {
      this.validateField(e.target);
      this.updateProgress();
    });

    // Navigation button clicks
    this.btnNext.addEventListener('click', (e) => {
      e.preventDefault();
      if (this.validateStage(this.currentStage)) {
        this.goToStage(this.currentStage + 1);
      }
    });

    this.btnPrev.addEventListener('click', (e) => {
      e.preventDefault();
      this.goToStage(this.currentStage - 1);
    });

    // Progress step clicks
    this.progressSteps.forEach(step => {
      step.addEventListener('click', (e) => {
        const stage = parseInt(e.currentTarget.dataset.section);
        if (stage <= this.currentStage) {
          this.goToStage(stage);
        }
      });
    });
  }

  goToStage(stageNum) {
    if (stageNum < 1 || stageNum > this.totalStages) return;

    // Hide current stage
    const currentStageEl = document.getElementById(`stage-${this.currentStage}`);
    if (currentStageEl) {
      currentStageEl.classList.add('hidden');
    }

    // Show new stage
    const newStageEl = document.getElementById(`stage-${stageNum}`);
    if (newStageEl) {
      newStageEl.classList.remove('hidden');
    }

    this.currentStage = stageNum;
    this.updateButtonVisibility();
    this.updateProgressStep();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  updateButtonVisibility() {
    // Update Next/Prev buttons
    if (this.currentStage === 1) {
      this.btnPrev.classList.remove('visible');
      this.btnNext.classList.remove('hidden');
      this.btnSubmit.classList.remove('visible');
    } else if (this.currentStage === this.totalStages) {
      this.btnPrev.classList.add('visible');
      this.btnNext.classList.add('hidden');
      this.btnSubmit.classList.add('visible');
    } else {
      this.btnPrev.classList.add('visible');
      this.btnNext.classList.remove('hidden');
      this.btnSubmit.classList.remove('visible');
    }
  }

  updateProgressStep() {
    this.progressSteps.forEach((step, idx) => {
      const stageNum = idx + 1;
      if (stageNum === this.currentStage) {
        step.classList.add('active');
      } else {
        step.classList.remove('active');
      }
      
      // Mark as completed
      if (this.stageCompletion[stageNum]) {
        step.classList.add('completed');
      }
    });
  }

  validateStage(stageNum) {
    if (stageNum === 1) {
      return this.validateStage1();
    } else if (stageNum === 2) {
      return this.validateStage2();
    } else if (stageNum === 3) {
      return this.validateStage3();
    }
    return false;
  }

  validateStage1() {
    const fields = [
      { el: document.getElementById('fullName'), validator: (v) => v.trim().length >= 3, msg: 'Tên phải có ít nhất 3 ký tự' },
      { el: document.getElementById('birthDate'), validator: (v) => this.isValidDate(v), msg: 'Ngày sinh không hợp lệ' },
      { el: document.getElementById('gender'), validator: (v) => v !== '', msg: 'Vui lòng chọn giới tính' },
      { el: document.getElementById('currentGrade'), validator: (v) => v !== '', msg: 'Vui lòng chọn lớp học' }
    ];

    let allValid = true;
    fields.forEach(({ el, validator, msg }) => {
      if (!validator(el.value)) {
        this.markFieldError(el, msg);
        allValid = false;
      } else {
        this.markFieldValid(el);
      }
    });

    this.stageCompletion[1] = allValid;
    return allValid;
  }

  validateStage2() {
    const interestChecked = document.querySelectorAll('input[name="interests"]:checked').length > 0;
    if (!interestChecked) {
      this.showStageError('Vui lòng chọn ít nhất một sở thích');
    }
    this.stageCompletion[2] = interestChecked;
    return interestChecked;
  }

  validateStage3() {
    const fields = [
      { el: document.getElementById('email'), validator: (v) => this.isValidEmail(v), msg: 'Email không hợp lệ' },
      { el: document.getElementById('parentPhone'), validator: (v) => v.replace(/\D/g, '').length >= 10, msg: 'Số điện thoại không hợp lệ' }
    ];

    let allValid = true;
    fields.forEach(({ el, validator, msg }) => {
      if (!validator(el.value)) {
        this.markFieldError(el, msg);
        allValid = false;
      } else {
        this.markFieldValid(el);
      }
    });

    this.stageCompletion[3] = allValid;
    return allValid;
  }

  validateField(field) {
    const parentGroup = field.closest('.form-group');
    if (!parentGroup) return;

    let isValid = true;
    let message = '';

    if (field.type === 'text' || field.type === 'email' || field.type === 'tel') {
      if (field.hasAttribute('required') && !field.value.trim()) {
        isValid = false;
        message = '⚠️ Trường này là bắt buộc';
      } else if (field.id === 'fullName' && field.value.trim().length < 3) {
        isValid = false;
        message = '⚠️ Tên phải có ít nhất 3 ký tự';
      } else if (field.id === 'email' && field.value && !this.isValidEmail(field.value)) {
        isValid = false;
        message = '❌ Email không hợp lệ';
      } else if (field.id === 'birthDate' && field.value && !this.isValidDate(field.value)) {
        isValid = false;
        message = '❌ Ngày sinh không hợp lệ (DD/MM/YYYY)';
      } else if (field.id === 'parentPhone' && field.value && field.value.replace(/\D/g, '').length < 10) {
        isValid = false;
        message = '❌ Số điện thoại không hợp lệ';
      } else if (field.value) {
        message = '✅ Hợp lệ';
      }
    } else if (field.type === 'select-one') {
      if (field.hasAttribute('required') && !field.value) {
        isValid = false;
        message = '⚠️ Vui lòng chọn một tùy chọn';
      }
    } else if (field.type === 'number') {
      if (field.value && (parseFloat(field.value) < 0 || parseFloat(field.value) > 10)) {
        isValid = false;
        message = '❌ GPA phải từ 0 đến 10';
      }
    }

    this.updateFieldDisplay(parentGroup, isValid, message);
    return isValid;
  }

  markFieldError(field, msg) {
    const group = field.closest('.form-group');
    if (group) {
      group.classList.add('has-error');
      group.classList.remove('is-valid');
      const feedback = group.querySelector('.form-feedback');
      if (feedback) feedback.remove();
      const newFeedback = document.createElement('div');
      newFeedback.className = 'form-feedback error';
      newFeedback.textContent = msg;
      group.appendChild(newFeedback);
    }
  }

  markFieldValid(field) {
    const group = field.closest('.form-group');
    if (group) {
      group.classList.add('is-valid');
      group.classList.remove('has-error');
    }
  }

  updateFieldDisplay(group, isValid, message) {
    const input = group.querySelector('input, select');
    const existingFeedback = group.querySelector('.form-feedback');
    
    if (existingFeedback) {
      existingFeedback.remove();
    }

    if (isValid && input.value) {
      group.classList.add('is-valid');
      group.classList.remove('has-error');
      if (message) {
        const feedback = document.createElement('div');
        feedback.className = 'form-feedback success';
        feedback.innerHTML = message;
        group.appendChild(feedback);
      }
    } else if (!isValid && input.value) {
      group.classList.add('has-error');
      group.classList.remove('is-valid');
      if (message) {
        const feedback = document.createElement('div');
        feedback.className = 'form-feedback error';
        feedback.innerHTML = message;
        group.appendChild(feedback);
      }
    } else {
      group.classList.remove('is-valid', 'has-error');
    }
  }

  showStageError(msg) {
    alert('⚠️ ' + msg);
  }

  isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  isValidDate(dateStr) {
    const [d, m, y] = dateStr.split('/');
    const date = new Date(y, m - 1, d);
    return date.getFullYear() == y && date.getMonth() == m - 1 && date.getDate() == d;
  }

  validateForm() {
    const section1Fields = [
      document.getElementById('fullName'),
      document.getElementById('birthDate'),
      document.getElementById('gender'),
      document.getElementById('currentGrade')
    ];

    const allValid = section1Fields.every(field => {
      if (field.hasAttribute('required')) {
        return field.value && this.validateField(field);
      }
      return true;
    });

    this.stageCompletion[1] = allValid;
    this.updateProgress();
  }

  updateProgress() {
    let completedStages = 0;
    
    if (this.stageCompletion[1]) completedStages++;
    if (this.stageCompletion[2]) completedStages++;
    if (this.stageCompletion[3]) completedStages++;

    const progressPercent = (completedStages / this.totalStages) * 100;
    if (this.progressBar) {
      this.progressBar.style.width = progressPercent + '%';
    }

    this.updateProgressStep();
  }
}

// Initialize form validator
const formValidator = new FormValidator();

// ==================== Choices.js Dropdown Enhancement ====================
// Initialize Choices.js for select dropdowns
if (typeof Choices !== 'undefined') {
  // Gender select
  const genderElement = document.getElementById('gender');
  if (genderElement) {
    const genderChoices = new Choices(genderElement, {
      searchEnabled: false,
      itemSelectText: '',
      shouldSort: false,
      position: 'top',
      classNames: {
        containerOuter: 'choices',
      },
      callbackOnInit: function() {
        console.log('Gender dropdown initialized');
      }
    });
    
    // Add z-index management via event listeners
    const genderFormGroup = genderElement.closest('.form-group');
    genderElement.addEventListener('showDropdown', function() {
      if (genderFormGroup) {
        genderFormGroup.classList.add('dropdown-active');
      }
    });
    genderElement.addEventListener('hideDropdown', function() {
      if (genderFormGroup) {
        genderFormGroup.classList.remove('dropdown-active');
      }
    });
  }

  // Current Grade select
  const gradeElement = document.getElementById('currentGrade');
  if (gradeElement) {
    const gradeChoices = new Choices(gradeElement, {
      searchEnabled: false,
      itemSelectText: '',
      shouldSort: false,
      position: 'top',
      classNames: {
        containerOuter: 'choices',
      },
      callbackOnInit: function() {
        console.log('Grade dropdown initialized');
      }
    });
    
    // Add z-index management via event listeners
    const gradeFormGroup = gradeElement.closest('.form-group');
    gradeElement.addEventListener('showDropdown', function() {
      if (gradeFormGroup) {
        gradeFormGroup.classList.add('dropdown-active');
      }
    });
    gradeElement.addEventListener('hideDropdown', function() {
      if (gradeFormGroup) {
        gradeFormGroup.classList.remove('dropdown-active');
      }
    });
  }
} else {
  console.warn('Choices.js library not loaded. Using default select elements.');
}

// ==================== Personal Info Real-time Validation ====================
function validatePersonalFields() {
  const fullName = document.getElementById('fullName');
  const birthDate = document.getElementById('birthDate');
  const gender = document.getElementById('gender');
  const currentGrade = document.getElementById('currentGrade');
  
  if (!fullName || !birthDate || !gender || !currentGrade) return false;
  
  const isValidName = fullName.value.trim().length >= 3;
  const isValidDate = /^\d{2}\/\d{2}\/\d{4}$/.test(birthDate.value) && formValidator.isValidDate(birthDate.value);
  const isValidGender = gender.value !== '';
  const isValidGrade = currentGrade.value !== '';
  
  return isValidName && isValidDate && isValidGender && isValidGrade;
}

// Add real-time validation listeners for personal info stage
function setupPersonalInfoListeners() {
  const fullName = document.getElementById('fullName');
  const birthDate = document.getElementById('birthDate');
  const gender = document.getElementById('gender');
  const currentGrade = document.getElementById('currentGrade');
  
  if (!fullName || !birthDate || !gender || !currentGrade) return;
  
  const updatePersonalProgress = () => {
    const isComplete = validatePersonalFields();
    formValidator.stageCompletion[1] = isComplete;
    formValidator.updateProgressStep();
  };
  
  fullName.addEventListener('input', updatePersonalProgress);
  fullName.addEventListener('blur', updatePersonalProgress);
  birthDate.addEventListener('input', updatePersonalProgress);
  birthDate.addEventListener('blur', updatePersonalProgress);
  gender.addEventListener('change', updatePersonalProgress);
  currentGrade.addEventListener('change', updatePersonalProgress);
}

// Initialize personal info listeners after DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', setupPersonalInfoListeners);
} else {
  setupPersonalInfoListeners();
}

// ==================== Interests Selection Enhancement ====================
document.querySelectorAll('.interest-item').forEach(item => {
  item.addEventListener('click', function(e) {
    e.preventDefault();
    const checkbox = this.querySelector('input[type="checkbox"]');
    checkbox.checked = !checkbox.checked;
    
    // Update visual state
    if (checkbox.checked) {
      this.classList.add('ring-2', 'ring-yellow-400', 'bg-yellow-400/10');
      this.style.animation = 'pulse 0.5s ease-out';
    } else {
      this.classList.remove('ring-2', 'ring-yellow-400', 'bg-yellow-400/10');
    }
    
    updateInterestCount();
    
    // Update progress in real-time when interests are selected
    const interestChecked = document.querySelectorAll('input[name="interests"]:checked').length > 0;
    formValidator.stageCompletion[2] = interestChecked;
    formValidator.updateProgressStep();
  });
  
  item.addEventListener('dragstart', function(e) {
    e.dataTransfer.effectAllowed = 'copy';
    e.dataTransfer.setData('interest', this.getAttribute('data-value'));
  });
});

// Drag and drop support for interests
document.getElementById('interests-container').addEventListener('dragover', (e) => {
  e.preventDefault();
  e.dataTransfer.dropEffect = 'copy';
});

function updateInterestCount() {
  const checkedCount = document.querySelectorAll('input[name="interests"]:checked').length;
  document.getElementById('interest-count').textContent = `${checkedCount}/10`;
}

// ==================== Contact Form Real-time Validation ====================
function validateContactFields() {
  const emailField = document.getElementById('email');
  const phoneField = document.getElementById('parentPhone');
  
  if (!emailField || !phoneField) return false;
  
  const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailField.value);
  const isValidPhone = phoneField.value.replace(/\D/g, '').length >= 10;
  
  return isValidEmail && isValidPhone;
}

// Add real-time validation listeners for contact stage
function setupContactFormListeners() {
  const emailField = document.getElementById('email');
  const phoneField = document.getElementById('parentPhone');
  
  if (!emailField || !phoneField) return;
  
  const updateContactProgress = () => {
    const isComplete = validateContactFields();
    formValidator.stageCompletion[3] = isComplete;
    formValidator.updateProgressStep();
  };
  
  emailField.addEventListener('input', updateContactProgress);
  emailField.addEventListener('blur', updateContactProgress);
  phoneField.addEventListener('input', updateContactProgress);
  phoneField.addEventListener('blur', updateContactProgress);
}

// Initialize contact form listeners after DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', setupContactFormListeners);
} else {
  setupContactFormListeners();
}

const numerologyData = {
  lifePath: {
    1: {
      title: 'Nhà Tiên Phong',
      desc: 'Bạn là người lãnh đạo bẩm sinh với ý chí mạnh mẽ và tinh thần độc lập. Bạn không ngại đi đầu và tạo ra con đường riêng. Sự sáng tạo và dũng khí của bạn sẽ mở ra những cánh cửa mới.',
      expanded: 'Tính cách quyết đoán, độc lập và có vision. Bạn là người khởi xướng những ý tưởng mới.',
      strengths: 'Khả năng lãnh đạo vượt trội, dũng cảm, quyết đoán, sáng tạo, độc lập.',
      challenges: 'Đôi khi quá tự tin, cô lập, khó chấp nhận ý kiến khác.',
      future: 'Thành công và chỉ huy trong lĩnh vực của bạn. Bạn sẽ trở thành người tiên phong trong ngành.',
      similarities: ['Steve Jobs', 'Thomas Edison', 'Martin Luther King Jr.'],
      recommendations: ['🎯 Học lãnh đạo quốc tế để nâng cao kỹ năng', '💪 Phát triển khả năng giao tiếp để bao dung hơn', '🔄 Tìm mentor để cân bằng tư duy'],
      activities: ['📌 Tham gia các dự án khởi nghiệp', '🌍 Lãnh đạo các dự án cộng đồng', '📚 Học kinh doanh quốc tế'],
      traits: { logic: 70, creative: 60, leadership: 95, communication: 65, adaptability: 55 },
      careers: ['Khởi nghiệp & Startup', 'Quản lý dự án', 'Kỹ sư phần mềm', 'Giám đốc điều hành'],
      countries: ['🇺🇸 Hoa Kỳ', '🇸🇬 Singapore', '🇮🇱 Israel'],
      environment: { title: 'Môi trường Cạnh tranh cao', desc: 'Phù hợp với các trường đại học hàng đầu, startup ecosystem mạnh' }
    },
    2: {
      title: 'Nhà Ngoại Giao',
      desc: 'Bạn có khả năng kết nối con người và tạo sự hài hòa. Sự nhạy cảm giúp bạn hiểu được cảm xúc người khác. Bạn là cầu nối tự nhiên giữa những ý tưởng và tâm hồn con người.',
      expanded: 'Chủ yếu là người hòa nhập, khoan dung, nhạy cảm với xung quanh.',
      strengths: 'Giao tiếp xuất sắc, hợp tác tốt, nhạy cảm, khoan dung, cân bằng.',
      challenges: 'Đôi khi quá nhạy cảm, khó quyết đoán, sợ xung đột.',
      future: 'Bạn sẽ trở thành những cầu nối đem lại hòa bình và hợp tác.',
      similarities: ['Dalai Lama', 'Michelle Obama', 'Pope Francis'],
      recommendations: ['🤝 Phát triển kỹ năng thương lượng', '💼 Học quản lý nhân sự', '🧘 Thực hành thiền để tăng cường sự bình tĩnh'],
      activities: ['🌐 Tham gia các tổ chức hòa bình', '👥 Làm trung gian xích lại', '📖 Tạo các nhóm hỗ trợ cộng đồng'],
      traits: { logic: 55, creative: 70, leadership: 50, communication: 90, adaptability: 85 },
      careers: ['Quan hệ công chúng', 'Tâm lý học', 'Nhân sự (HR)', 'Đàm phán & Hòa giải'],
      countries: ['🇨🇦 Canada', '🇳🇿 New Zealand', '🇳🇱 Hà Lan'],
      environment: { title: 'Môi trường Hợp tác', desc: 'Phù hợp với các trường chú trọng teamwork và phát triển cá nhân' }
    },
    3: {
      title: 'Người Sáng Tạo',
      desc: 'Bạn có trí tưởng tượng phong phú và khả năng biểu đạt xuất sắc. Nghệ thuật và giao tiếp là thế mạnh của bạn. Bạn có thể biến những ý tưởng thành hiện thực thông qua sáng tạo.',
      expanded: 'Tính cách vui vẻ, sáng tạo, biểu đạt tốt và đầy sinh khí.',
      strengths: 'Sáng tạo vô hạn, giao tiếp thuần thục, tích cực, vui vẻ.',
      challenges: 'Thỉnh thoảng thiếu tập trung, quá lạc quan, khó quản lý chi phí.',
      future: 'Bạn sẽ thành công trong các lĩnh vực sáng tạo và truyền thông.',
      similarities: ['Oprah Winfrey', 'Walt Disney', 'Robin Williams'],
      recommendations: ['🎨 Phát triển kỹ năng thiết kế và quản lý dự án', '⏰ Học kỹ năng time management', '💡 Kết hợp sáng tạo với chiến lược kinh doanh'],
      activities: ['🎭 Tham gia các sự kiện sáng tạo', '🎬 Tạo nội dung video/podcast', '✍️ Viết blog hoặc sách'],
      traits: { logic: 50, creative: 95, leadership: 60, communication: 85, adaptability: 80 },
      careers: ['Thiết kế đồ họa', 'Marketing sáng tạo', 'Truyền thông đa phương tiện', 'Quản lý sắp xếp sự kiện'],
      countries: ['🇬🇧 Anh Quốc', '🇫🇷 Pháp', '🇮🇹 Italy'],
      environment: { title: 'Môi trường Tự do sáng tạo', desc: 'Phù hợp với các trường nghệ thuật và thiết kế hàng đầu' }
    },
    4: {
      title: 'Người Xây Dựng',
      desc: 'Bạn là người thực tế, có tổ chức và đáng tin cậy. Bạn xây dựng nền tảng vững chắc cho mọi thứ. Sự chịu khó và kỷ luật của bạn là chìa khóa thành công.',
      expanded: 'Tính cách ổn định, có tổ chức, đáng tin cậy và kiên trì.',
      strengths: 'Sắp xếp tốt, đáng tin cậy, chịu khó, kỷ luật, thực tế.',
      challenges: 'Quá cứng nhắc, chông chênh với những thay đổi, thiếu sáng tạo.',
      future: 'Bạn sẽ xây dựng những nền tảng kiên cố trong sự nghiệp.',
      similarities: ['Warren Buffett', 'Bill Gates', 'Jeff Bezos'],
      recommendations: ['🏗️ Phát triển kỹ năng lãnh đạo và quản lý dự án', '🎨 Tìm cách kết hợp sáng tạo vào công việc', '🔄 Học thích ứng với sự thay đổi'],
      activities: ['📊 Quản lý các dự án lớn', '🏢 Xây dựng các hệ thống chuẩn mực', '📈 Phát triển chiến lược kinh doanh'],
      traits: { logic: 90, creative: 45, leadership: 65, communication: 55, adaptability: 50 },
      careers: ['Kỹ sư xây dựng', 'Kế toán - Kiểm toán', 'Quản lý vận hành', 'Lập kế hoạch chiến lược'],
      countries: ['🇩🇪 Đức', '🇯🇵 Nhật Bản', '🇨🇭 Thụy Sĩ'],
      environment: { title: 'Môi trường Có cấu trúc', desc: 'Phù hợp với các trường kỹ thuật và đại học nghiên cứu truyền thống' }
    },
    5: {
      title: 'Người Khai Phá',
      desc: 'Bạn yêu tự do và thích khám phá. Sự đa dạng và thay đổi là nguồn năng lượng của bạn. Bạn có khả năng thích ứng nhanh chóng với mọi tình huống.',
      expanded: 'Tính cách linh hoạt, tò mò, yêu thích tự do và sự thay đổi.',
      strengths: 'Thích ứng tốt, máu mưu mẹo, giao tiếp quốc tế, sáng dạ.',
      challenges: 'Thiếu tập trung, hay thay đổi ý định, khó kỷ luật.',
      future: 'Bạn sẽ là những người khám phá những cơ hội mới.',
      similarities: ['Richard Branson', 'Oprah', 'Chris Hemsworth'],
      recommendations: ['🧭 Học kỹ năng focus và tập trung', '📚 Phát triển kiến thức sâu về một lĩnh vực', '✈️ Sử dụng sự linh hoạt để tạo ra những cuộc phiêu lưu có mục đích'],
      activities: ['🌍 Du lịch để khám phá và tìm hiểu', '📱 Khám phá công nghệ mới', '🚀 Tham gia các startup'],
      traits: { logic: 60, creative: 75, leadership: 55, communication: 80, adaptability: 95 },
      careers: ['Du lịch & Khách sạn', 'Kinh doanh quốc tế', 'Báo chí - Truyền thông', 'Quản lý nguồn lực con người'],
      countries: ['🇦🇺 Australia', '🇪🇸 Tây Ban Nha', '🇹🇭 Thái Lan'],
      environment: { title: 'Môi trường Đa văn hóa', desc: 'Phù hợp với các chương trình trao đổi quốc tế và học semester abroad' }
    },
    6: {
      title: 'Người Chăm Sóc',
      desc: 'Bạn có trái tim nhân ái và tinh thần trách nhiệm cao. Gia đình và cộng đồng là ưu tiên của bạn. Bạn là người mà mọi người tin tưởng.',
      expanded: 'Tính cách yêu thương, chăm sóc và đầy trách nhiệm.',
      strengths: 'Lòng vị tha, chăm sóc tốt, trách nhiệm cao, đáng tin cậy.',
      challenges: 'Có thể đôi khi mất cân bằng, quá lo lắng cho người khác.',
      future: 'Bạn sẽ là những người chăm sóc và hỗ trợ cho cộng đồng.',
      similarities: ['Mother Teresa', 'Malala', 'Angelina Jolie'],
      recommendations: ['❤️ Học cách chăm sóc bản thân', '⚖️ Tìm cân bằng giữa cho đi và nhận lại', '🎓 Phát triển kỹ năng chuyên môn trong lĩnh vực chăm sóc'],
      activities: ['🏥 Tham gia các hoạt động từ thiện', '👨‍👩‍👧‍👦 Hỗ trợ cộng đồng địa phương', '📚 Học các kỹ năng tư vấn'],
      traits: { logic: 55, creative: 65, leadership: 60, communication: 85, adaptability: 70 },
      careers: ['Y tế - Điều dưỡng', 'Giáo dục', 'Công tác xã hội', 'Tư vấn hôn nhân gia đình'],
      countries: ['🇸🇪 Thụy Điển', '🇫🇮 Phần Lan', '🇳🇴 Na Uy'],
      environment: { title: 'Môi trường Nhân văn', desc: 'Phù hợp với các trường có chương trình phúc lợi xã hội và y tế' }
    },
    7: {
      title: 'Nhà Phân Tích',
      desc: 'Bạn có trí tuệ sắc bén và khả năng tư duy sâu. Nghiên cứu và khám phá chân lý là đam mê của bạn. Bạn có khả năng nhìn thấy những điều mà người khác bỏ lỡ.',
      expanded: 'Tính cách tư tưởng sâu sắc, phân tích logic, yêu khám phá.',
      strengths: 'Phân tích sâu, tư duy logic, tìm tòi, chính xác, khách quan.',
      challenges: 'Quá nghi ngờ, khó tin người, có thể bắt bệnh.',
      future: 'Bạn sẽ là những nhà khoa học, nhà triết học hoặc chuyên gia phân tích.',
      similarities: ['Albert Einstein', 'Stephen Hawking', 'Carl Sagan'],
      recommendations: ['🔬 Phát triển các kỹ năng nghiên cứu', '🗣️ Học cách chia sẻ kiến thức hiệu quả', '🤝 Phát triển kỹ năng giao tiếp xã hội'],
      activities: ['📖 Nghiên cứu chuyên sâu về lĩnh vực quan tâm', '🎓 Tham gia các khóa học cao cấp', '📝 Viết bài phân tích và bình luận'],
      traits: { logic: 95, creative: 70, leadership: 45, communication: 50, adaptability: 60 },
      careers: ['Nghiên cứu khoa học', 'Data Science', 'Triết học - Tâm lý', 'Phân tích tài chính'],
      countries: ['🇬🇧 Anh Quốc', '🇺🇸 Hoa Kỳ', '🇩🇪 Đức'],
      environment: { title: 'Môi trường Nghiên cứu', desc: 'Phù hợp với các trường đại học nghiên cứu và viện học thuật' }
    },
    8: {
      title: 'Nhà Chiến Lược',
      desc: 'Bạn có tầm nhìn kinh doanh và khả năng quản lý xuất sắc. Thành công vật chất là động lực của bạn, nhưng bạn cũng biết cách sử dụng quyền lực một cách trách nhiệm.',
      expanded: 'Tính cách quyết đoán, tham vọng, có khả năng quản lý tài chính.',
      strengths: 'Khả năng lãnh đạo kinh doanh, quản lý triệu chứng tốt, quyết đoán, tự tin.',
      challenges: 'Có thể quá tập trung vào tiền, ích kỷ, công việc làm dàn tâm.',
      future: 'Bạn sẽ thành công trong kinh doanh và lãnh đạo tổ chức lớn.',
      similarities: ['Donald Trump', 'Elon Musk', 'Richard Branson'],
      recommendations: ['💰 Phát triển kỹ năng tài chính và đầu tư', '🤝 Học cách chia sẻ thành công', '🧘 Cân bằng công việc và cuộc sống'],
      activities: ['📊 Quản lý các dự án kinh doanh', '💼 Phát triển các kế hoạch chiến lược', '🏢 Xây dựng tinh cỏ công ty'],
      traits: { logic: 85, creative: 55, leadership: 90, communication: 70, adaptability: 65 },
      careers: ['Tài chính - Ngân hàng', 'Quản trị kinh doanh', 'Luật doanh nghiệp', 'Bất động sản'],
      countries: ['🇺🇸 Hoa Kỳ', '🇭🇰 Hồng Kông', '🇬🇧 Anh Quốc'],
      environment: { title: 'Môi trường Kinh doanh', desc: 'Phù hợp với các trường MBA top và business schools' }
    },
    9: {
      title: 'Người Nhân Ái',
      desc: 'Bạn có tầm nhìn rộng và tinh thần vị tha. Bạn quan tâm đến nhân loại và muốn tạo ra sự thay đổi tích cực. Bạn thấy cái chung trong sự khác biệt.',
      expanded: 'Tính cách vị tha, có tâm nhìn toàn cầu, hòa nhập.',
      strengths: 'Vị tha, tầm nhìn rộng, hòa nhập, cảm thông, sáng tạo.',
      challenges: 'Có thể mệt mỏi từ việc quan tâm quá nhiều, khó tập trung.',
      future: 'Bạn sẽ là những người chủ chốt trong các phần nhân đạo.',
      similarities: ['Nelson Mandela', 'Gandhi', 'Greta Thunberg'],
      recommendations: ['🌍 Phát triển tầm nhìn chiến lược', '⚖️ Học cách thiết định ranh giới', '💪 Phát triển kỹ năng lãnh đạo phong trào'],
      activities: ['🌱 Tham gia các tổ chức môi trường', '🤲 Làm công tác nhân đạo', '🌐 Tham gia các tổ chức quốc tế'],
      traits: { logic: 60, creative: 80, leadership: 70, communication: 85, adaptability: 90 },
      careers: ['Phát triển bền vững', 'NGO & Phi lợi nhuận', 'Quan hệ quốc tế', 'Ngoại giao'],
      countries: ['🇳🇱 Hà Lan', '🇸🇪 Thụy Điển', '🇨🇭 Thụy Sĩ'],
      environment: { title: 'Môi trường Toàn cầu', desc: 'Phù hợp với các tổ chức quốc tế và chương trình phát triển' }
    },
    11: {
      title: 'Người Truyền Cảm Hứng',
      desc: 'Bạn có trực giác mạnh mẽ và khả năng truyền cảm hứng. Bạn là cầu nối giữa ý tưởng và hiện thực. Bạn có sứ mệnh giúp đỡ những người khác.',
      expanded: 'Tính cách có thần thông, truyền cảm hứng, nhạy cảm cao.',
      strengths: 'Trực giác mạnh, truyền cảm hứng, giao tiếp tâm linh, sáng tạo.',
      challenges: 'Quá nhạy cảm, khó ta tập, áp lực nội tâm cao.',
      future: 'Bạn sẽ là những nhà huấn luyện, coach hoặc nhà tâm linh.',
      similarities: ['Oprah Winfrey', 'Tony Robbins', 'Deepak Chopra'],
      recommendations: ['🧘 Phát triển thực hành thiền', '📚 Học tâm lý học', '💬 Phát triển kỹ năng coaching'],
      activities: ['🎓 Thành lập các khóa học coaching', '🎤 Nói chuyện truyền cảm hứng', '📖 Viết sách luyện tâm'],
      traits: { logic: 75, creative: 90, leadership: 80, communication: 95, adaptability: 70 },
      careers: ['Coaching & Mentoring', 'Tâm lý trị liệu', 'Diễn giả - Nhà văn', 'Nhà giáo dục'],
      countries: ['🇺🇸 Hoa Kỳ', '🇬🇧 Anh Quốc', '🇦🇺 Australia'],
      environment: { title: 'Môi trường Phát triển cá nhân', desc: 'Phù hợp với các chương trình leadership và personal development' }
    },
    22: {
      title: 'Kiến Trúc Sư Vĩ Đại',
      desc: 'Bạn có khả năng biến những ý tưởng lớn thành hiện thực. Bạn là master builder của thế giới. Những công trình của bạn sẽ tồn tại lâu dài.',
      expanded: 'Tính cách lớn lao, có tầm nhìn chiến lược, xây dựng bền vững.',
      strengths: 'Tầm nhìn toàn cầu, lãnh đạo kế hoạch lớn, độc lập, quyết đoán.',
      challenges: 'Quá tham vồng, áp lực nội tâm cao, khó tin người.',
      future: 'Bạn sẽ xây dựng những công trình vĩ đại cho nhân loại.',
      similarities: ['Steve Jobs', 'Frank Lloyd Wright', 'Elon Musk'],
      recommendations: ['🏗️ Phát triển kỹ năng quản lý dự án quy mô lớn', '🤝 Học cách giao tiếp hiệu quả', '🧘 Quản lý áp lực và stress'],
      activities: ['🌍 Tham gia các dự án xây dựng cơ sở hạ tầng', '🏛️ Quy hoạch các dự án đô thị', '💼 Xây dựng các tổ chức lớn'],
      traits: { logic: 90, creative: 85, leadership: 95, communication: 75, adaptability: 70 },
      careers: ['Kiến trúc', 'Quản lý đại dự án', 'Chính sách công', 'Phát triển cấu trúc'],
      countries: ['🇺🇸 Hoa Kỳ', '🇨🇳 Trung Quốc', '🇦🇪 UAE'],
      environment: { title: 'Môi trường Quy mô lớn', desc: 'Phù hợp với các dự án tầm quốc gia và quốc tế' }
    },
    33: {
      title: 'Bậc Thầy Chữa Lành',
      desc: 'Bạn có năng lượng chữa lành và tinh thần phụng sự. Bạn là nguồn ánh sáng cho những người xung quanh. Bạn có khả năng thay đổi cuộc sống con người.',
      expanded: 'Tính cách tâm linh mạnh mẽ, muốn chữa lành thế giới.',
      strengths: 'Năng lượng chữa lành, giao tiếp tâm linh, vị tha, yêu thương.',
      challenges: 'Quá lý tưởng, có thể mệt mỏi từ việc chữa lành người khác.',
      future: 'Bạn sẽ là những nhà lãnh đạo tâm linh hoặc chữa lành.',
      similarities: ['Mother Teresa', 'Thich Nhat Hanh', 'Louise Hay'],
      recommendations: ['🙏 Phát triển thực hành tâm linh', '❤️ Học chăm sóc bản thân', '🎓 Tập huấn để trở thành chữa lành hay tư vấn'],
      activities: ['🧘 Dạy thiền và yoga', '💆 Tạo những không gian chữa lành', '📚 Viết sách về sức khỏe tinh thần'],
      traits: { logic: 65, creative: 85, leadership: 75, communication: 95, adaptability: 85 },
      careers: ['Y học tổng thể', 'Giáo dục đặc biệt', 'Tâm linh - Wellness', 'Công tác nhân đạo'],
      countries: ['🇮🇳 Ấn Độ', '🇹🇭 Thái Lan', '🇳🇿 New Zealand'],
      environment: { title: 'Môi trường Chữa lành', desc: 'Phù hợp với các trung tâm wellness và healing' }
    }
  },
  destiny: {
    1: 'Người Tiên Phong', 2: 'Nhà Hợp Tác', 3: 'Người Biểu Đạt',
    4: 'Người Kiến Tạo', 5: 'Người Tự Do', 6: 'Người Chăm Sóc',
    7: 'Người Tìm Kiếm', 8: 'Người Thành Đạt', 9: 'Người Vị Tha',
    11: 'Người Giác Ngộ', 22: 'Master Builder', 33: 'Master Healer'
  },
  soul: {
    1: 'Khao khát Độc lập', 2: 'Khao khát Hòa hợp', 3: 'Khao khát Biểu đạt',
    4: 'Khao khát Ổn định', 5: 'Khao khát Tự do', 6: 'Khao khát Yêu thương',
    7: 'Khao khát Hiểu biết', 8: 'Khao khát Thành công', 9: 'Khao khát Cống hiến',
    11: 'Khao khát Giác ngộ', 22: 'Khao khát Xây dựng', 33: 'Khao khát Chữa lành'
  },
  personalYear: {
    1: 'Khởi đầu mới', 2: 'Hợp tác & Kiên nhẫn', 3: 'Sáng tạo & Biểu đạt',
    4: 'Xây dựng nền tảng', 5: 'Thay đổi & Tự do', 6: 'Gia đình & Trách nhiệm',
    7: 'Học hỏi & Nội tâm', 8: 'Thành công & Vật chất', 9: 'Hoàn thành & Buông bỏ'
  }
};

// ==================== Numerology Calculations ====================
function removeVietnameseAccents(str) {
  return str.normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D');
}

function reduceToSingleDigit(num, keepMaster = true) {
  while (num > 9) {
    if (keepMaster && (num === 11 || num === 22 || num === 33)) break;
    num = String(num).split('').reduce((a, b) => a + parseInt(b), 0);
  }
  return num;
}

function calculateLifePath(dateStr) {
  // Convert DD/MM/YYYY to YYYY-MM-DD format if needed
  let dateToProcess = dateStr;
  if (dateStr.includes('/')) {
    const [day, month, year] = dateStr.split('/');
    dateToProcess = `${year}-${month}-${day}`;
  }
  
  const [year, month, day] = dateToProcess.split('-').map(Number);
  const sum = String(day).split('').reduce((a, b) => a + parseInt(b), 0)
    + String(month).split('').reduce((a, b) => a + parseInt(b), 0)
    + String(year).split('').reduce((a, b) => a + parseInt(b), 0);
  return reduceToSingleDigit(sum);
}

function calculateDestiny(name) {
  const normalized = removeVietnameseAccents(name).toUpperCase().replace(/[^A-Z]/g, '');
  const values = { A:1,B:2,C:3,D:4,E:5,F:6,G:7,H:8,I:9,J:1,K:2,L:3,M:4,N:5,O:6,P:7,Q:8,R:9,S:1,T:2,U:3,V:4,W:5,X:6,Y:7,Z:8 };
  const sum = normalized.split('').reduce((acc, char) => acc + (values[char] || 0), 0);
  return reduceToSingleDigit(sum);
}

function calculateSoulUrge(name) {
  const normalized = removeVietnameseAccents(name).toUpperCase().replace(/[^A-Z]/g, '');
  const vowels = { A:1, E:5, I:9, O:6, U:3 };
  const sum = normalized.split('').reduce((acc, char) => acc + (vowels[char] || 0), 0);
  return reduceToSingleDigit(sum);
}

function calculatePersonalYear(dateStr) {
  // Convert DD/MM/YYYY to YYYY-MM-DD format if needed
  let dateToProcess = dateStr;
  if (dateStr.includes('/')) {
    const [day, month, year] = dateStr.split('/');
    dateToProcess = `${year}-${month}-${day}`;
  }
  
  const [year, month, day] = dateToProcess.split('-').map(Number);
  const currentYear = new Date().getFullYear();
  const sum = String(day).split('').reduce((a, b) => a + parseInt(b), 0)
    + String(month).split('').reduce((a, b) => a + parseInt(b), 0)
    + String(currentYear).split('').reduce((a, b) => a + parseInt(b), 0);
  return reduceToSingleDigit(sum, false);
}

// ==================== UI Functions ====================
function showPage(pageId) {
  ['form-page', 'loading-page', 'results-page'].forEach(id => {
    document.getElementById(id).classList.add('hidden');
  });
  document.getElementById(pageId).classList.remove('hidden');
  window.scrollTo(0, 0);
}

function showToast(title, message, icon = '✅') {
  const toast = document.getElementById('toast');
  document.getElementById('toast-title').textContent = title;
  document.getElementById('toast-message').textContent = message;
  document.getElementById('toast-icon').textContent = icon;
  
  toast.classList.remove('translate-y-32', 'opacity-0');
  toast.classList.add('translate-y-0', 'opacity-100');
  
  setTimeout(closeToast, 4000);
}

function closeToast() {
  const toast = document.getElementById('toast');
  toast.classList.add('translate-y-32', 'opacity-0');
  toast.classList.remove('translate-y-0', 'opacity-100');
}

async function showLoadingAnimation(lifePath, birthDate) {
  showPage('loading-page');
  const spinningNumber = document.getElementById('spinning-number');
  const loadingText = document.getElementById('loading-text');
  
  // Display age and year
  // Convert DD/MM/YYYY to standard date parsing
  let dateToProcess = birthDate;
  if (birthDate.includes('/')) {
    const [day, month, year] = birthDate.split('/');
    dateToProcess = `${year}-${month}-${day}`;
  }
  
  const [year, month, day] = dateToProcess.split('-').map(Number);
  const current = new Date();
  const age = current.getFullYear() - year - (current.getMonth() < month - 1 || (current.getMonth() === month - 1 && current.getDate() < day) ? 1 : 0);
  document.getElementById('birth-year').textContent = year;
  document.getElementById('current-age').textContent = `${age} tuổi`;
  
  const messages = [
    'Tính toán con số chủ đạo...',
    'Phân tích sứ mệnh cuộc đời...',
    'Khám phá linh hồn bạn...',
    'Xác định năm cá nhân...',
    'Mapping ngành nghề phù hợp...',
    'Tìm kiếm quốc gia lý tưởng...',
    'Xây dựng lộ trình tương lai...'
  ];
  
  let counter = 0;
  const spinInterval = setInterval(() => {
    spinningNumber.textContent = Math.floor(Math.random() * 9) + 1;
    counter++;
    if (counter % 12 === 0) {
      loadingText.textContent = messages[Math.floor(counter / 12) % messages.length];
    }
  }, 80);
  
  await new Promise(resolve => setTimeout(resolve, 3200));
  
  clearInterval(spinInterval);
  spinningNumber.textContent = lifePath;
}

function renderResults(userData) {
  const data = numerologyData.lifePath[userData.lifePathNumber] || numerologyData.lifePath[7];
  
  // Update main card
  document.getElementById('life-path-number').textContent = userData.lifePathNumber;
  document.getElementById('personality-title').textContent = data.title;
  document.getElementById('personality-desc').textContent = data.desc;
  
  // Update expanded personality section
  document.getElementById('personality-expanded').textContent = data.expanded;
  document.getElementById('personality-strengths').textContent = data.strengths;
  document.getElementById('personality-challenges').textContent = data.challenges;
  document.getElementById('personality-future').textContent = data.future;
  
  // Update similar numbers
  const similarNumbersText = data.similarities ? 
    `Các nhân vật nổi tiếng có cùng con số với bạn: ${data.similarities.join(', ')}. Họ đã đạt được những thành tích lớn lao mà bạn cũng có khả năng đạt được.` : 
    'Bạn chia sẻ con số này với những người lãnh đạo và tư tưởng gia nổi tiếng.';
  document.getElementById('similar-numbers').textContent = similarNumbersText;
  
  // Update recommendations
  const recommendationsList = document.getElementById('recommendations');
  recommendationsList.innerHTML = '';
  if (data.recommendations) {
    data.recommendations.forEach(rec => {
      const li = document.createElement('li');
      li.textContent = rec;
      recommendationsList.appendChild(li);
    });
  }
  
  // Update developmental activities
  const activitiesList = document.getElementById('developmental-activities');
  activitiesList.innerHTML = '';
  if (data.activities) {
    data.activities.forEach(activity => {
      const li = document.createElement('li');
      li.textContent = activity;
      activitiesList.appendChild(li);
    });
  }
  
  // Update number cards
  document.getElementById('destiny-number').textContent = userData.destinyNumber;
  document.getElementById('destiny-title').textContent = numerologyData.destiny[userData.destinyNumber] || 'Chưa xác định';
  
  document.getElementById('soul-number').textContent = userData.soulUrge;
  document.getElementById('soul-title').textContent = numerologyData.soul[userData.soulUrge] || 'Chưa xác định';
  
  document.getElementById('personal-year').textContent = userData.personalYear;
  document.getElementById('year-title').textContent = numerologyData.personalYear[userData.personalYear] || 'Năm đặc biệt';
  
  // Render trait bars dynamically
  renderTraitBars(data.traits);
  
  // Render radar chart
  renderRadarChart(data.traits);
  
  // Render timeline
  renderTimeline();
  
  // Setup tab buttons
  setupTabButtons();
  
  // Bind action buttons
  bindActionButtons();
  
  showPage('results-page');
}

function renderTraitBars(traits) {
  const traitBarsContainer = document.getElementById('trait-bars');
  const traitNames = {
    logic: 'Logic',
    creative: 'Sáng tạo',
    leadership: 'Lãnh đạo',
    communication: 'Giao tiếp',
    adaptability: 'Thích nghi'
  };
  
  traitBarsContainer.innerHTML = '';
  
  Object.entries(traits).forEach(([key, value]) => {
    const traitDiv = document.createElement('div');
    traitDiv.className = 'flex items-center gap-4';
    traitDiv.innerHTML = `
      <span class="text-sm font-semibold w-20">${traitNames[key]}</span>
      <div class="flex-1 trait-bar h-3 rounded-full">
        <div class="trait-fill h-full" style="width: ${value}%;"></div>
      </div>
      <span class="text-sm font-bold">${value}%</span>
    `;
    traitBarsContainer.appendChild(traitDiv);
  });
}

function renderRadarChart(traits) {
  const ctx = document.getElementById('radarChart').getContext('2d');
  
  if (radarChart) radarChart.destroy();
  
  radarChart = new Chart(ctx, {
    type: 'radar',
    data: {
      labels: ['Logic', 'Sáng tạo', 'Lãnh đạo', 'Giao tiếp', 'Thích nghi'],
      datasets: [{
        label: 'Năng lực của bạn',
        data: [traits.logic, traits.creative, traits.leadership, traits.communication, traits.adaptability],
        backgroundColor: 'rgba(212, 175, 55, 0.25)',
        borderColor: '#d4af37',
        borderWidth: 3,
        pointBackgroundColor: '#d4af37',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: '#d4af37',
        pointRadius: 6,
        pointHoverRadius: 8
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      scales: {
        r: {
          beginAtZero: true,
          max: 100,
          ticks: { stepSize: 20, color: 'rgba(255,255,255,0.5)', backdropColor: 'transparent', font: { size: 12 } },
          grid: { color: 'rgba(255,255,255,0.1)', lineWidth: 2 },
          angleLines: { color: 'rgba(255,255,255,0.15)', lineWidth: 2 },
          pointLabels: { color: '#d4af37', font: { size: 13, weight: 'bold' } }
        }
      },
      plugins: { legend: { display: true, labels: { color: '#d4af37', font: { size: 12 } } } }
    }
  });
}

function renderTimeline() {
  const currentYear = new Date().getFullYear();
  const timelineHTML = `
    <div class="timeline-item">
      <div class="font-semibold text-yellow-400 text-sm">${currentYear}</div>
      <h4 class="text-lg font-bold mb-2">Chuẩn bị cơ bản</h4>
      <p class="text-gray-300 text-sm mb-2">✓ Học IELTS/TOEFL (5-6 tháng)</p>
      <p class="text-gray-300 text-sm mb-2">✓ Tìm hiểu trường, ngành</p>
      <p class="text-gray-300 text-sm">✓ Tham khảo chuyên gia</p>
    </div>
    
    <div class="timeline-item">
      <div class="font-semibold text-blue-400 text-sm">${currentYear + 1} Quý 1</div>
      <h4 class="text-lg font-bold mb-2">Chuẩn bị hồ sơ</h4>
      <p class="text-gray-300 text-sm mb-2">✓ Lấy chứng chỉ IELTS/TOEFL</p>
      <p class="text-gray-300 text-sm mb-2">✓ Chuẩn bị GPA, résumé</p>
      <p class="text-gray-300 text-sm">✓ Viết essay cá nhân</p>
    </div>
    
    <div class="timeline-item">
      <div class="font-semibold text-purple-400 text-sm">${currentYear + 1} Quý 2-3</div>
      <h4 class="text-lg font-bold mb-2">Nộp hồ sơ</h4>
      <p class="text-gray-300 text-sm mb-2">✓ Submit đơn đăng ký</p>
      <p class="text-gray-300 text-sm mb-2">✓ Tham gia phỏng vấn</p>
      <p class="text-gray-300 text-sm">✓ Chờ kết quả (2-4 tuần)</p>
    </div>
    
    <div class="timeline-item">
      <div class="font-semibold text-green-400 text-sm">${currentYear + 1} Quý 4</div>
      <h4 class="text-lg font-bold mb-2">Xin visa & chuẩn bị</h4>
      <p class="text-gray-300 text-sm mb-2">✓ Nhận Offer letter</p>
      <p class="text-gray-300 text-sm mb-2">✓ Chuẩn bị visa (2-3 tháng)</p>
      <p class="text-gray-300 text-sm">✓ Lên kế hoạch du học</p>
    </div>
    
    <div class="timeline-item">
      <div class="font-semibold text-pink-400 text-sm">${currentYear + 2} Quý 1</div>
      <h4 class="text-lg font-bold mb-2">✈️ Lên đường!</h4>
      <p class="text-gray-300 text-sm mb-2">✓ Nộp visa & hồ sơ</p>
      <p class="text-gray-300 text-sm mb-2">✓ Mua vé máy bay</p>
      <p class="text-gray-300 text-sm">✓ Bắt đầu hành trình du học</p>
    </div>
  `;
  document.getElementById('timeline-container').innerHTML = timelineHTML;
}

function setupTabButtons() {
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', function() {
      const tabName = this.getAttribute('data-tab');
      
      // Hide all tabs
      document.querySelectorAll('.tab-content').forEach(tab => tab.classList.add('hidden'));
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('tab-active'));
      
      // Show selected tab
      document.getElementById(`tab-${tabName}`).classList.remove('hidden');
      this.classList.add('tab-active');
    });
  });
}

// ==================== Form Submission ====================
document.getElementById('survey-form').addEventListener('submit', async function(e) {
  e.preventDefault();
  
  // Prevent double submission
  const submitBtn = document.getElementById('submit-btn');
  if (submitBtn.disabled) return;
  
  submitBtn.disabled = true;
  submitBtn.innerHTML = '<span class="animate-spin">⏳</span> Đang xử lý...';
  
  const fullName = document.getElementById('fullName').value.trim();
  const birthDate = document.getElementById('birthDate').value;
  const gender = document.getElementById('gender').value;
  const currentGrade = document.getElementById('currentGrade').value;
  const gpa = document.getElementById('gpa').value || '0';
  const email = document.getElementById('email').value.trim();
  const parentPhone = document.getElementById('parentPhone').value.trim();
  
  // ==================== Scroll Reveal Animation System ====================
  class ScrollRevealManager {
    constructor() {
      this.elements = document.querySelectorAll('.scroll-reveal, .scroll-reveal-left, .scroll-reveal-right, .reveal-card, .chart-container');
      this.observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
      };
      this.init();
    }

    init() {
      if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
          entries.forEach(entry => {
            if (entry.isIntersecting) {
              entry.target.classList.add('in-view');
              observer.unobserve(entry.target);
            }
          });
        }, this.observerOptions);

        this.elements.forEach(el => observer.observe(el));
      } else {
        // Fallback for older browsers
        this.elements.forEach(el => el.classList.add('in-view'));
      }
    }
  }

  // Initialize scroll reveals when results page loads
  if (document.getElementById('results-page') && !document.getElementById('results-page').classList.contains('hidden')) {
    new ScrollRevealManager();
  }

  // ==================== Enhanced Form Button Interactions ====================
  const submitBtn2 = document.getElementById('submit-btn');
  if (submitBtn2) {
    submitBtn2.addEventListener('mouseenter', function() {
      this.style.transform = 'translateY(-6px)';
      this.style.boxShadow = '0 20px 50px rgba(212, 175, 55, 0.6)';
    });
    
    submitBtn2.addEventListener('mouseleave', function() {
      this.style.transform = 'translateY(0)';
      this.style.boxShadow = '0 8px 25px rgba(212, 175, 55, 0.3)';
    });
  }

  // ==================== Tab Interaction Enhancement ====================
  const tabButtons = document.querySelectorAll('.tab-btn');
  tabButtons.forEach(btn => {
    btn.addEventListener('click', function() {
      tabButtons.forEach(b => b.classList.remove('tab-active'));
      this.classList.add('tab-active');
      
      // Smooth transition
      this.style.borderBottomColor = '#d4af37';
      this.style.color = '#d4af37';
    });
  });

  // ==================== Page Transition Animations ====================
  function transitionPage(fromPageId, toPageId) {
    const fromPage = document.getElementById(fromPageId);
    const toPage = document.getElementById(toPageId);
    
    if (fromPage && toPage) {
      fromPage.style.opacity = '0';
      fromPage.style.transition = 'opacity 0.5s ease-out';
      
      setTimeout(() => {
        fromPage.classList.add('hidden');
        toPage.classList.remove('hidden');
        toPage.style.opacity = '0';
        
        setTimeout(() => {
          toPage.style.opacity = '1';
          toPage.style.transition = 'opacity 0.5s ease-in';
        }, 50);
      }, 500);
    }
  }

  // Store transition function globally for use in form submission
  window.transitionPage = transitionPage;


  const interests = Array.from(document.querySelectorAll('input[name="interests"]:checked'))
    .map(cb => cb.value).join(',');
  
  const lifePathNumber = calculateLifePath(birthDate);
  const destinyNumber = calculateDestiny(fullName);
  const soulUrge = calculateSoulUrge(fullName);
  const personalYear = calculatePersonalYear(birthDate);
  
  currentUserData = {
    id: Date.now().toString(),
    fullName,
    birthDate,
    gender,
    currentGrade,
    gpa,
    interests,
    email,
    parentPhone,
    lifePathNumber,
    destinyNumber,
    soulUrge,
    personalYear,
    createdAt: new Date().toISOString()
  };
  
  // ==================== Send Data to Webhook ====================
  try {
    const WEBHOOK_URL = 'https://crm.bizfly.vn/public-api/public/webhook?id=6982f56bfab3ac8ccb03e23d&crm_token=09a169fdc3b13fa820711e4d0c85f3ebfbbda923&project_id=695b85c8320583313135ddfa';
    
    // Calculate age from birth date
    let dateToProcessAge = birthDate;
    if (birthDate.includes('/')) {
      const [day, month, year] = birthDate.split('/');
      dateToProcessAge = `${year}-${month}-${day}`;
    }
    const [yearBirth, monthBirth, dayBirth] = dateToProcessAge.split('-').map(Number);
    const currentDate = new Date();
    const age = currentDate.getFullYear() - yearBirth - (currentDate.getMonth() < monthBirth - 1 || (currentDate.getMonth() === monthBirth - 1 && currentDate.getDate() < dayBirth) ? 1 : 0);
    
    // Prepare simplified user information for notes
    const userNote = `Tên: ${fullName}, Tuổi: ${age}, GPA: ${gpa || 'N/A'}, Lớp/Năm: ${currentGrade}`;
    
    const webhookData = {
      form_type: 'Numerology Career Compass',
      full_name: fullName,
      birth_date: birthDate,
      phone: parentPhone,
      email: email,
      country: 'Vietnam',
      total_score: lifePathNumber.toString(),
      success_rate: `${Math.min(95, 75 + parseInt(gpa) * 2)}%`,
      source: 'form thần số học',
      note: userNote
    };
    
    await fetch(WEBHOOK_URL, {
      method: 'POST',
      body: new URLSearchParams(webhookData)
    });
    
    console.log('✅ Webhook sent successfully');
  } catch (error) {
    console.error('❌ Webhook error:', error);
    // Continue with the flow even if webhook fails
  }
  
  if (window.dataSdk && allRecords.length < 999) {
    const result = await window.dataSdk.create(currentUserData);
    if (result.isError) console.error('Error saving data:', result.error);
  }

  // Save user data to localStorage for the results page
  localStorage.setItem('numerologyUserData', JSON.stringify(currentUserData));

  // Show loading animation briefly, then redirect to results page
  showPage('loading-page');
  const spinningNumber = document.getElementById('spinning-number');
  const loadingText = document.getElementById('loading-text');
  
  // Display age and year
  let dateToProcess = birthDate;
  if (birthDate.includes('/')) {
    const [day, month, year] = birthDate.split('/');
    dateToProcess = `${year}-${month}-${day}`;
  }
  
  const [year, month, day] = dateToProcess.split('-').map(Number);
  const current = new Date();
  const age = current.getFullYear() - year - (current.getMonth() < month - 1 || (current.getMonth() === month - 1 && current.getDate() < day) ? 1 : 0);
  document.getElementById('birth-year').textContent = year;
  document.getElementById('current-age').textContent = `${age} tuổi`;
  
  const messages = [
    'Tính toán con số chủ đạo...',
    'Phân tích sứ mệnh cuộc đời...',
    'Khám phá linh hồn bạn...',
    'Xác định năm cá nhân...',
    'Mapping ngành nghề phù hợp...',
    'Tìm kiếm quốc gia lý tưởng...',
    'Xây dựng lộ trình tương lai...'
  ];
  
  let counter = 0;
  const spinInterval = setInterval(() => {
    spinningNumber.textContent = Math.floor(Math.random() * 9) + 1;
    counter++;
    if (counter % 12 === 0) {
      loadingText.textContent = messages[Math.floor(counter / 12) % messages.length];
    }
  }, 80);

  await new Promise(resolve => setTimeout(resolve, 2500));
  
  clearInterval(spinInterval);
  spinningNumber.textContent = lifePathNumber;
  
  // Redirect to results page after animation
  await new Promise(resolve => setTimeout(resolve, 700));
  window.location.href = 'numerology-results.html';
  
  submitBtn.disabled = false;
  submitBtn.innerHTML = '<span id="btn-text">🔮 Khám phá lộ trình tương lai của bạn</span>';
});

// ==================== Action Functions ====================
function bindActionButtons() {
  // Bind CTA buttons
  const generatePdfBtn = document.getElementById('generate-pdf-btn');
  const requestConsultationBtn = document.getElementById('request-consultation-btn');
  const shareResultBtn = document.getElementById('share-result-btn');
  const startOverBtn = document.getElementById('start-over-btn');
  const closeToastBtn = document.getElementById('close-toast-btn');
  const closeModalBtn = document.getElementById('close-modal-btn');
  const confirmConsultationBtn = document.getElementById('confirm-consultation-btn');
  
  if (generatePdfBtn) generatePdfBtn.addEventListener('click', generatePDF);
  if (requestConsultationBtn) requestConsultationBtn.addEventListener('click', requestConsultation);
  if (shareResultBtn) shareResultBtn.addEventListener('click', shareResult);
  if (startOverBtn) startOverBtn.addEventListener('click', startOver);
  if (closeToastBtn) closeToastBtn.addEventListener('click', closeToast);
  if (closeModalBtn) closeModalBtn.addEventListener('click', closeModal);
  if (confirmConsultationBtn) confirmConsultationBtn.addEventListener('click', confirmConsultation);
}

function generatePDF() {
  showToast('Đang tạo PDF', 'Báo cáo sẽ được gửi qua email trong vài phút', '📄');
}

function requestConsultation() {
  document.getElementById('consultation-modal').classList.remove('hidden');
}

function closeModal() {
  document.getElementById('consultation-modal').classList.add('hidden');
}

function confirmConsultation() {
  closeModal();
  showToast('Đã đăng ký!', 'Chuyên gia sẽ liên hệ bạn trong 24h', '👨‍🏫');
}

function shareResult() {
  if (navigator.share) {
    navigator.share({
      title: 'Kết quả Thần số học của tôi',
      text: `Con số chủ đạo của tôi là ${currentUserData?.lifePathNumber}!`,
      url: window.location.href
    });
  } else {
    showToast('Đã sao chép!', 'Link đã được sao chép vào clipboard', '📋');
  }
}

function startOver() {
  if (confirm('⚠️ Bạn có chắc muốn làm lại? Toàn bộ dữ liệu sẽ bị xóa.')) {
    // Clear all stored data
    localStorage.removeItem('numerologyUserData');
    localStorage.removeItem('numerologyFormData');
    sessionStorage.clear();
    // Reset form
    const form = document.getElementById('survey-form');
    if (form) form.reset();
    // Reset page to form
    showPage('form-page');
    window.scrollTo(0, 0);
  }
}

// ==================== SDK Initialization ====================
async function initSDKs() {
  if (window.elementSdk) {
    await window.elementSdk.init({
      defaultConfig,
      onConfigChange: async (newConfig) => {
        config = { ...config, ...newConfig };
        // Update company name if changed
        if (newConfig.company_name) {
          document.getElementById('company-name').textContent = newConfig.company_name;
          document.getElementById('footer-company').textContent = newConfig.company_name;
        }
      },
      mapToCapabilities: (cfg) => ({
        recolorables: [
          {
            get: () => cfg.primary_color || defaultConfig.primary_color,
            set: (v) => { cfg.primary_color = v; window.elementSdk.setConfig({ primary_color: v }); }
          }
        ],
        borderables: [],
        fontEditable: undefined,
        fontSizeable: undefined
      }),
      mapToEditPanelValues: (cfg) => new Map([
        ['app_title', cfg.app_title || defaultConfig.app_title],
        ['cta_text', cfg.cta_text || defaultConfig.cta_text],
        ['company_name', cfg.company_name || defaultConfig.company_name]
      ])
    });
  }
  
  if (window.dataSdk) {
    const dataHandler = {
      onDataChanged: (data) => {
        allRecords = data || [];
      }
    };
    const result = await window.dataSdk.init(dataHandler);
    if (result.isError) console.error('Failed to initialize Data SDK:', result.error);
  }
}

initSDKs();
