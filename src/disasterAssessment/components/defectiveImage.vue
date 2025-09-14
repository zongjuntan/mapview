<template>
  <div class="defectiveImage">
    <div class="tip-top">
      <div class="tip">
        <div class="prefix-icon"></div>
        <h3>缺陷图片</h3>
      </div>
      <div class="goback" @click="goback">
        <i class="el-icon-back"></i>
        <span>返回</span>
      </div>
    </div>
    <el-form ref="ruleForm" label-width="80px" inline :model="formData">
      <el-form-item
        label="巡检专业:"
        prop="configText"
      >
        <el-select v-model="formData.powerGridFlag" disabled clearable placeholder="请选择巡检专业">
          <el-option :value="1" label="主网"></el-option>
          <el-option :value="2" label="配网"></el-option>
        </el-select>
      </el-form-item>
      <!-- <el-form-item clearable label="任务名称:" prop="content">
        <el-input
          v-model="formData.content"
          placeholder="请输入任务名称"
          style="width: 100%"
        ></el-input>
      </el-form-item>
      <el-form-item clearable label="区段名称:" prop="content">
        <el-input
          v-model="formData.content"
          placeholder="请输入区段名称"
          style="width: 100%"
        ></el-input>
      </el-form-item>
      <el-form-item clearable label="上传人:" prop="content">
        <el-input
          v-model="formData.content"
          placeholder="请输入上传人"
          style="width: 100%"
        ></el-input>
      </el-form-item> -->
      <el-form-item
        label="缺陷等级:"
        prop="configText"
      >
        <el-select v-model="formData.defectLevel" clearable placeholder="请选择缺陷等级">
          <el-option
            v-for="item in defectLevelOption"
            :key="item.value"
            :value="item.value"
            :label="item.label"
            >
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item
        label="缺陷类型:"
        prop="configText"
      >
        <el-select v-model="formData.defectTypeName" clearable placeholder="请选择缺陷类型">
          <el-option
            v-for="item in defectTypeNameOption"
            :key="item.key"
            :value="item.key"
            :label="item.label"
            >
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item
        label="时间:"
        prop="configText"
      >
        <el-date-picker
            v-model="formData.timer"
            clearable
            ref="datePicker"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            format="yyyy-MM-dd"
            value-format="yyyy-MM-dd"
            type="daterange"
            style="width: 255px;"
          >
          </el-date-picker>
      </el-form-item>
      <el-form-item
        label=""
        prop="configText"
        style="float: right;"
      >
        <el-button type="primary" size="mini" icon="el-icon-search">查询</el-button>
      </el-form-item>
    </el-form>
    <ul class="imageContent">
      <li class="item" v-for="item in imageData" :key="item.id">
        <p>{{ item.targetName + item.towerName }}</p>
        <img src="@/assets/images/layer.png" alt="">
        <div class="status">
          <div class="type">
            <i class="el-icon-user"></i>
            <span>{{ defectTypeName }}</span>
          </div>
          <span>紧急</span>
        </div>
      </li>
    </ul>
    <el-pagination
      layout="total, sizes, prev, pager, next, jumper"
      background
      :page-size="pagination.size"
      :page-sizes="[10, 20, 30, 40, 50, 100]"
      :total="pagination.total"
      :current-page.sync="pagination.page"
      @size-change="changeSize"
      @current-change="changeCurrent"
    ></el-pagination>
  </div>
</template>

<script>
import DisasterAPI from "@/api/disasterAssessment/index.js";

export default {
  props: {
    defectData: {
      type: Object,
      default: () => ({})
    }
  },
  data() {
    return {
      formData: {
        powerGridFlag: '',
        defectLevel: '',
        defectTypeName: '',
        timer: null,
      },
      defectLevelOption: [
        {
          value: 1,
          label: "紧急",
        },
        {
          value: 2,
          label: "重大",
        },
        {
          value: 3,
          label: "一般",
        },
        {
          value: 4,
          label: "其他",
        },
      ],
      defectTypeNameOption: [],
      pagination: {
				page: 1,
				size: 10,
				total: 0,
			},
      imageData: [],
    };
  },
  watch:{
    defectData:{
      handler(val) {
        console.log(val, 'val')
        this.formData.powerGridFlag = this.defectData.powerGridFlag
        this.init()
      },
      deep: true,
      immediate: true
    }
  },
  mounted() {
  },
  beforeDestroy() {
  },
  methods: {
    async init() {
      const {data: response} = await DisasterAPI.getTaskDefectPage({	    
        taskId: this.defectData.id,
        powerGridFlag: this.formData.powerGridFlag,
        defectLevel: this.formData.defectLevel,
        defectTypeName: this.formData.defectTypeName,
        defectstartTime: this.formData.timer ? this.formData.timer[0] : '',//开始时间
        defectendTime: this.formData.timer ? this.formData.timer[1] : '',//结束时间
        current: this.pagination.page,
        size: this.pagination.size,
      })
      this.imageData = response.records
      this.getTaskDisasterCount([ this.defectData.id ])
    },
    async getTaskDisasterCount(taskIds = []) {
      const {data: response} = await DisasterAPI.getTaskDisasterCount(taskIds)
      this.defectTypeNameOption = response.data.defectTypeCountList || []
    },
    goback() {
      this.$emit('goback', false)
    },
    changeSize(size) {
			this.pagination.page = 1
			this.pagination.size = size
      this.init()
		},
		changeCurrent(page){
			this.pagination.page = page
      this.init()
		},
  },
};
</script>

<style lang="scss" scoped>
  .defectiveImage {
    background: #041124;
    border-radius: 6px;
    z-index: 101;
    position: absolute;
    left: 0;
    top: 0;
    height: 100%;
    width: 100%;
    padding: 8px;
    display: flex;
    flex-direction: column;
    .tip-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 2px;
      border-radius: 4px;
      .tip {
        display: flex;
        justify-content: flex-start;
        align-items: center;
        .prefix-icon{
          display: block;
          margin-right: 4px;
          width: 5px;
          height: 16px;
          background: linear-gradient(180deg, #2af3fe 0%, #2a86f2 100%);
          border-radius: 999px;
          align-self: center;
        }
      }
      .goback {
        border: 1px solid #23c5d2;
        color: #23c5d2;
        font-size: 12px;
        padding: 2px 10px 2px 5px;
        border-radius: 4px;
        cursor: pointer;
        user-select: none;
        &:hover {
          opacity: 0.8;
        }
        i {
          font-size: 16px;
          padding-right: 5px;
        }
      }
      
    }
    .el-form {
      padding: 10px 0;
      ::v-deep {
        .el-form-item__label {
          color: white;
        }
        .el-input__inner {
          background: #0e2f5f;
          border: none;
          color: white;
          .el-range-separator {
            color: #afb6c1;
            line-height: 33px;
            width: 20px;
          }
          .el-range-input {
            background: #0e2f5f;
            color: white;
          }
        }
        .el-radio__label {
          padding-left: 4px;
          color: #637899;
        }
        .el-radio__input.is-checked+.el-radio__label {
            color: #409EFF;
        }
      }
    }
    .imageContent {
      flex: 1;
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(188px, 1fr));
      gap: 10px;
      overflow: auto;
      &::-webkit-scrollbar-track {
        background-color: #041124;
      }
      &::-webkit-scrollbar-thumb {
        background-color: #223045;
      }
      .item {
        height: 199px;
        width: 188px;
        border: 1px solid #1d5397;
        display: flex;
        flex-direction: column;
        padding: 5px;
        border-radius: 4px;
        background: #11233d;
        cursor: pointer;
        &:hover {
          opacity: 0.8;
          border: 2px solid #1d5397;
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
</style>
