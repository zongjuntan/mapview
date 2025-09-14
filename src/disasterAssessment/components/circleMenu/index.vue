<template>
  <div class="imageContent">
    <p>湛江35Kv某某线NXXX-XXXXXX杆塔单元</p>
    <img src="@/assets/images/layer.png" alt="">
    <div class="status">
      <div class="type">
        <i class="el-icon-user"></i>
        <span>断杆</span>
      </div>
      <span>紧急</span>
    </div>
    <div class="arrow"></div>
  </div>
</template>
<script>
export default {
  name: '',
  props: {
    from: {
      type: String,
      default: 'mapPopup'
    },
    limit: {
      type: Number,
      default: 6
    },
    menu: {
      type: Array,
      default: () => ([])
    },
    showText: {
      type: Boolean,
      default: false
    },
    show: {
      type: Boolean,
      default: false
    },
    props: {
      type: Object,
      default: () => {
        return {
          icon: 'icon',
          fullLabel: 'label',
          label: 'label',
          tooltip: 'label'
        }
      }
    }
  },
  data() {
    return {
      cursor: 0
    }
  },
  computed: {
  },
  created() {
  },
  methods: {

  }
}
</script>
<style lang="scss" scoped>
  .imageContent {
      height: 140px;
      width: 140px;
      display: flex;
      flex-direction: column;
      padding: 5px;
      background: rgba(66, 90, 124, 0.9);
      border: 1px solid #0b76f7;
      border-radius: 4px;
      cursor: pointer;
      position: relative;
      &:hover {
        opacity: 0.8;
      }
      p {
        font-size: 12px;
        font-weight: bold;
      }
      img {
        flex: 1;
        overflow: hidden;
        margin: 5px 0;
      }
      .status {
        display: flex;
        justify-content: space-between;
        .type {
          font-size: 12px;
          font-weight: bold;
          color: #0a89ff;
        }
        >span {
          background: #f54141;
          padding: 0px 8px;
          font-size: 12px;
          border-radius: 3px;
        }
      }
      .arrow {
        position: absolute;
        bottom: -10px;
        left: 42%;
        height: 20px;
        width: 20px;
        /* background: rgba(66, 90, 124, -0.1); */
        transform: rotate(45deg);
        border-bottom: 1px solid #0b76f7;
        border-right: 1px solid #0b76f7;
        &::before {
          content: "";
          width: 0;
          height: 0;
          display: block;
          border-left: 14px solid transparent;
          border-right: 14px solid transparent;
          border-top: 14px solid rgba(66, 90, 124, 0.9);
          transform: rotate(315deg) translate(-5px, 5px);
        }
      }
    }
</style>
