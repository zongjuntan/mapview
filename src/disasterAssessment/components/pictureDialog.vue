<template>
  <el-dialog
    :visible="visible" 
    @close="handleClose"
    :close-on-click-modal="false"
    :modal-append-to-body="false"
    :destroy-on-close="true"
    @open="handleOpen"
    width="900px"
    title="巡检照片">
    <div class="container">
      <div class="tabs">
        <div class="tabLeft">
          <span :class="['tabItem', active ? 'active' : '']" @click="handleTab">【巡检区段】35KV某某线路_干线</span>
          <span :class="['tabItem', !active ? 'active' : '']" @click="handleTab">未分类的照片</span>
        </div>
        <div class="tabRight">
          <el-select v-model="noFlyType" clearable placeholder="请选择">
            <el-option value="禁飞区" label="禁飞区"></el-option>
            <el-option value="限飞区" label="限飞区"></el-option>
          </el-select>
        </div>
      </div>
      <ul class="imageContent">
        <li class="item" v-for="item in 10" :key="item">
          <img src="@/assets/images/layer.png" alt="">
          <div class="status">
            <div class="type">
              <i class="el-icon-user"></i>
              <span>断杆</span>
            </div>
            <span>紧急</span>
          </div>
        </li>
      </ul>
    </div>
    <template #footer>
      <el-button type="primary" size="small" icon="el-icon-download" @click="handleDownload" :loading="loading">下载任务照片</el-button>
    </template>
  </el-dialog>
</template>

<script>
export default {
  data() {
    return {
      visible: false,
      loading: false,
      active: true,
      noFlyType: '',
    };
  },
  watch: {
    hour: {
      handler(val) {
      },
      deep: true,
      immediate: false
    }
  },
  mounted() {
  },
  beforeDestroy() {
  },
  methods: {
    handleTab() {
      this.active = !this.active
    },
    handleClose() {
      this.visible = false
      console.log(111)
    },
    handleOpen() {},
    handleDownload() {},
  },
};
</script>

<style lang="scss" scoped>
  ::v-deep {
    .el-dialog {
      background: #1f2937;
      .el-dialog__header {
        .el-dialog__title {
          color: white;
        }
      }
      .container {
        .tabs {
          display: flex;
          border-bottom: 1px solid #1a366a;
          .tabItem {
            padding: 10px;
            border-radius: 4px;
            background: #051731;
            border: 1px solid #1a366a;
            color: #1769db;
            cursor: pointer;
            &:hover {
              opacity: 0.8;
            }
          }
          .active {
            background: linear-gradient(180deg, #2590de 0%, #115198 100%);
            border: none;
            color: white;
          }
        }
        .imageContent {
          padding: 10px;
          height: 460px;
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 10px;
          overflow: auto;
          &::-webkit-scrollbar-track {
            background-color: #041124;
          }
          &::-webkit-scrollbar-thumb {
            background-color: #223045;
          }
          .item {
            border: 1px solid #1d5397;
            display: flex;
            flex-direction: column;
            padding: 5px;
            border-radius: 4px;
            background: #11233d;
            cursor: pointer;
            &:hover {
              opacity: 0.8;
              border: 1px solid #0b71f1;
            }
            p {
              font-size: 12px;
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
                color: #469ff2;
              }
              >span {
                background: #f54141;
                padding: 0px 8px;
                font-size: 12px;
                border-radius: 3px;
              }
            }
          }
        }
      }
    }
  }
</style>
