import './styles/index.css'

import NdButton from './components/button/Button.vue'
import NdInput from './components/input/Input.vue'
import NdInputNumber from './components/input-number/InputNumber.vue'
import NdSelect from './components/select/Select.vue'
import NdCheckbox from './components/checkbox/Checkbox.vue'
import NdCheckboxGroup from './components/checkbox/CheckboxGroup.vue'
import NdRadio from './components/radio/Radio.vue'
import NdRadioGroup from './components/radio/RadioGroup.vue'
import NdSwitch from './components/switch/Switch.vue'
import NdSlider from './components/slider/Slider.vue'
import NdForm from './components/form/Form.vue'
import NdFormItem from './components/form/FormItem.vue'
import NdTag from './components/tag/Tag.vue'
import NdBadge from './components/badge/Badge.vue'
import NdAvatar from './components/avatar/Avatar.vue'
import NdCard from './components/card/Card.vue'
import NdTable from './components/table/Table.vue'
import NdProgress from './components/progress/Progress.vue'
import NdTimeline from './components/timeline/Timeline.vue'
import NdCollapse from './components/collapse/Collapse.vue'
import NdCollapseItem from './components/collapse/CollapseItem.vue'
import NdTabs from './components/tabs/Tabs.vue'
import NdTabPane from './components/tabs/TabPane.vue'
import NdEmpty from './components/empty/Empty.vue'
import NdSkeleton from './components/skeleton/Skeleton.vue'
import NdDivider from './components/divider/Divider.vue'
import NdAlert from './components/alert/Alert.vue'
import NdModal from './components/modal/Modal.vue'
import NdDrawer from './components/drawer/Drawer.vue'
import NdLoading from './components/loading/Loading.vue'
import NdTooltip from './components/tooltip/Tooltip.vue'
import NdPopover from './components/popover/Popover.vue'
import NdDropdown from './components/dropdown/Dropdown.vue'
import NdMenu from './components/menu/Menu.vue'
import NdPagination from './components/pagination/Pagination.vue'
import NdSteps from './components/steps/Steps.vue'
import NdBreadcrumb from './components/breadcrumb/Breadcrumb.vue'
import NdUpload from './components/upload/Upload.vue'
import NdDatePicker from './components/date-picker/DatePicker.vue'
import NdTree from './components/tree/Tree.vue'
import NdCascader from './components/cascader/Cascader.vue'
import NdColorPicker from './components/color-picker/ColorPicker.vue'
import NdRate from './components/rate/Rate.vue'
import NdCarousel from './components/carousel/Carousel.vue'
import NdCarouselItem from './components/carousel/CarouselItem.vue'
import NdImage from './components/image/Image.vue'
import NdIcon from './components/icon/Icon.vue'
import { message } from './components/message/index.js'

const components = [
  NdButton,
  NdInput,
  NdInputNumber,
  NdSelect,
  NdCheckbox,
  NdCheckboxGroup,
  NdRadio,
  NdRadioGroup,
  NdSwitch,
  NdSlider,
  NdForm,
  NdFormItem,
  NdTag,
  NdBadge,
  NdAvatar,
  NdCard,
  NdTable,
  NdProgress,
  NdTimeline,
  NdCollapse,
  NdCollapseItem,
  NdTabs,
  NdTabPane,
  NdEmpty,
  NdSkeleton,
  NdDivider,
  NdAlert,
  NdModal,
  NdDrawer,
  NdLoading,
  NdTooltip,
  NdPopover,
  NdDropdown,
  NdMenu,
  NdPagination,
  NdSteps,
  NdBreadcrumb,
  NdUpload,
  NdDatePicker,
  NdTree,
  NdCascader,
  NdColorPicker,
  NdRate,
  NdCarousel,
  NdCarouselItem,
  NdImage,
  NdIcon,
]

const install = (app) => {
  components.forEach((comp) => {
    app.component(comp.name, comp)
  })
  app.config.globalProperties.$message = message
}

const NeonDeckUI = { install, version: '0.1.2' }

export {
  NdButton,
  NdInput,
  NdInputNumber,
  NdSelect,
  NdCheckbox,
  NdCheckboxGroup,
  NdRadio,
  NdRadioGroup,
  NdSwitch,
  NdSlider,
  NdForm,
  NdFormItem,
  NdTag,
  NdBadge,
  NdAvatar,
  NdCard,
  NdTable,
  NdProgress,
  NdTimeline,
  NdCollapse,
  NdCollapseItem,
  NdTabs,
  NdTabPane,
  NdEmpty,
  NdSkeleton,
  NdDivider,
  NdAlert,
  NdModal,
  NdDrawer,
  NdLoading,
  NdTooltip,
  NdPopover,
  NdDropdown,
  NdMenu,
  NdPagination,
  NdSteps,
  NdBreadcrumb,
  NdUpload,
  NdDatePicker,
  NdTree,
  NdCascader,
  NdColorPicker,
  NdRate,
  NdCarousel,
  NdCarouselItem,
  NdImage,
  NdIcon,
  message,
  install,
}

export default NeonDeckUI
